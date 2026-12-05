#!/usr/bin/env bash
set -euo pipefail

SITE_ROOT="/var/www/korealu.top"
DIST_DIR="${SITE_ROOT}/lowcode"
SERVER_DIR="${SITE_ROOT}/lowcode-server"
DATA_DIR="${SITE_ROOT}/lowcode-data"
SCRIPT_DIR="${SITE_ROOT}/.lowcode-scripts"
PORT=3099

mkdir -p "${DATA_DIR}/pages" "${DATA_DIR}/submissions" "${DATA_DIR}/uploads"

# 1. 自动探测服务器上的 Node (>=16) 运行时；若无则自动下载独立 Node LTS 运行时至 /opt/lowcode-node
find_node_bin() {
  local candidates=()
  if command -v node >/dev/null 2>&1; then
    candidates+=("$(command -v node)")
  fi
  candidates+=(
    "/opt/lowcode-node/bin/node"
    "/usr/local/bin/node"
    "/usr/bin/node"
  )
  for p in /root/.nvm/versions/node/*/bin/node /www/server/nodejs/*/bin/node /www/server/nvm/versions/node/*/bin/node; do
    if [ -x "$p" ]; then
      candidates+=("$p")
    fi
  done

  for bin in "${candidates[@]}"; do
    if [ -x "$bin" ]; then
      local major
      major="$("$bin" -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
      if [ "${major}" -ge 16 ] 2>/dev/null; then
        echo "$bin"
        return 0
      fi
    fi
  done
  return 1
}

NODE_BIN="$(find_node_bin || true)"

if [ -z "${NODE_BIN}" ]; then
  echo "[lowcode-deploy] 未检测到 Node>=16，正在安装独立 Node v20.19.0 LTS 至 /opt/lowcode-node ..."
  ARCH="$(uname -m)"
  case "${ARCH}" in
    x86_64|amd64) NODE_ARCH="x64" ;;
    aarch64|arm64) NODE_ARCH="arm64" ;;
    *) echo "Unsupported arch: ${ARCH}" >&2; exit 1 ;;
  esac
  VER="v20.19.0"
  TAR="node-${VER}-linux-${NODE_ARCH}.tar.xz"
  TMP_TAR="/tmp/${TAR}"
  curl -fsSL --connect-timeout 15 "https://npmmirror.com/mirrors/node/${VER}/${TAR}" -o "${TMP_TAR}" \
    || curl -fsSL --connect-timeout 15 "https://nodejs.org/dist/${VER}/${TAR}" -o "${TMP_TAR}"
  rm -rf /opt/lowcode-node
  mkdir -p /opt/lowcode-node
  tar -xJf "${TMP_TAR}" -C /opt/lowcode-node --strip-components=1
  rm -f "${TMP_TAR}"
  NODE_BIN="/opt/lowcode-node/bin/node"
fi

echo "[lowcode-deploy] 使用 Node 运行时: ${NODE_BIN} ($(${NODE_BIN} -v))"

# 2. 注册并重启 systemd 守护服务 lowcode-h5.service（崩溃自愈、开机自启）
if command -v systemctl >/dev/null 2>&1 && [ -d /run/systemd/system ]; then
  cat >/etc/systemd/system/lowcode-h5.service <<EOF
[Unit]
Description=LowCode H5 Studio Lightweight Server (/lowcode/)
After=network.target

[Service]
Type=simple
WorkingDirectory=${SERVER_DIR}
Environment=NODE_ENV=production
Environment=HOST=127.0.0.1
Environment=PORT=${PORT}
Environment=BASE_PREFIX=/lowcode
Environment=DIST_DIR=${DIST_DIR}
Environment=DATA_DIR=${DATA_DIR}
ExecStart=${NODE_BIN} ${SERVER_DIR}/index.mjs
Restart=always
RestartSec=2
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
EOF

  systemctl daemon-reload
  systemctl enable lowcode-h5.service >/dev/null 2>&1 || true
  systemctl restart lowcode-h5.service
else
  pkill -f "${SERVER_DIR}/index.mjs" 2>/dev/null || true
  nohup env NODE_ENV=production HOST=127.0.0.1 PORT="${PORT}" BASE_PREFIX=/lowcode \
    DIST_DIR="${DIST_DIR}" DATA_DIR="${DATA_DIR}" \
    "${NODE_BIN}" "${SERVER_DIR}/index.mjs" >/var/log/lowcode-h5.log 2>&1 &
fi

# 3. 本地健康探针验收（确保上游 100% 就绪后再切流 Nginx）
HEALTH_OK=0
for _ in $(seq 1 25); do
  if curl -sf "http://127.0.0.1:${PORT}/lowcode/api/health" >/dev/null 2>&1; then
    HEALTH_OK=1
    break
  fi
  sleep 0.3
done

if [ "${HEALTH_OK}" -ne 1 ]; then
  echo "[lowcode-deploy] 服务健康检查失败！" >&2
  if command -v journalctl >/dev/null 2>&1; then
    journalctl -u lowcode-h5.service -n 40 --no-pager >&2 || true
  fi
  exit 1
fi

echo "[lowcode-deploy] 本地服务健康检查通过: $(curl -sf "http://127.0.0.1:${PORT}/lowcode/api/health")"

# 4. 更新 Nginx /lowcode/ 反向代理并平滑 reload
python3 "${SCRIPT_DIR}/configure-nginx.py"
