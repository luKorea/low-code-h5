#!/usr/bin/env python3
"""将 korealu.top 站点中的 /lowcode/ 升级挂载至本地轻量服务端 (127.0.0.1:3099)，保留原有 SSL 证书与其余路由。"""

from __future__ import print_function

import re
import subprocess
import sys
from pathlib import Path

MARKER = "# lowcode-proxy-v2"
UPSTREAM_PORT = 3099

SNIPPET = f"""
    {MARKER}
    location = /lowcode {{
        return 301 /lowcode/;
    }}

    location ^~ /lowcode/ {{
        proxy_pass http://127.0.0.1:{UPSTREAM_PORT};
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 20m;
    }}
"""

SEARCH_ROOTS = (
    Path("/etc/nginx"),
    Path("/usr/local/nginx/conf"),
    Path("/www/server/panel/vhost/nginx"),
    Path("/www/server/nginx/conf"),
)

LOWCODE_LOC_RE = re.compile(
    r"\n?[ \t]*(?:#[^\n]*lowcode[^\n]*\n[ \t]*)?location\s+(?:=\s*/lowcode|\^~\s*/lowcode/|/lowcode/)\s*\{",
    re.MULTILINE,
)


def server_blocks(text):
    blocks = []
    cursor = 0
    token = "server"
    while True:
        start = text.find(token, cursor)
        if start < 0:
            return blocks
        brace = text.find("{", start)
        if brace < 0 or text[start:brace].strip() != token:
            cursor = start + len(token)
            continue
        depth = 0
        for index in range(brace, len(text)):
            char = text[index]
            if char == "{":
                depth += 1
            elif char == "}":
                depth -= 1
                if depth == 0:
                    blocks.append((brace, index))
                    cursor = index + 1
                    break
        else:
            return blocks


def strip_existing_lowcode_locations(server_body):
    """移除 server 块内旧版静态或旧版反代的 /lowcode location 块（按花括号配对精确剥离）。"""
    out = server_body
    while True:
        match = LOWCODE_LOC_RE.search(out)
        if not match:
            break
        open_brace = match.end() - 1
        depth = 0
        close_brace = -1
        for idx in range(open_brace, len(out)):
            ch = out[idx]
            if ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    close_brace = idx
                    break
        if close_brace < 0:
            break
        end_pos = close_brace + 1
        while end_pos < len(out) and out[end_pos] in (" ", "\t"):
            end_pos += 1
        if end_pos < len(out) and out[end_pos] == "\n":
            end_pos += 1
        out = out[: match.start()] + out[end_pos:]
    return out


def conf_files():
    found = []
    for root in SEARCH_ROOTS:
        if not root.exists():
            continue
        found.extend(path for path in root.rglob("*.conf") if path.is_file())
    return found


def patch(text):
    updated = text
    shift = 0
    changed = False
    for open_brace, close_brace in server_blocks(text):
        block = text[open_brace : close_brace + 1]
        if "korealu.top" not in block:
            continue
        if "ssl" not in block and "443" not in block:
            continue
        if MARKER in block:
            continue
        cleaned_inner = strip_existing_lowcode_locations(block[1:-1]).rstrip()
        rebuilt_block = "{" + cleaned_inner + "\n" + SNIPPET + "}\n"
        real_start = open_brace + shift
        real_end = close_brace + 1 + shift
        while real_end < len(updated) and updated[real_end] == "\n":
            real_end += 1
            break
        updated = updated[:real_start] + rebuilt_block + updated[real_end:]
        shift += len(rebuilt_block) - (real_end - real_start)
        changed = True
    return updated if changed else None


def reload_nginx():
    subprocess.run(["nginx", "-t"], check=True)
    reloaded = subprocess.run(["nginx", "-s", "reload"])
    if reloaded.returncode == 0:
        return
    subprocess.run(["systemctl", "reload", "nginx"], check=True)


def main():
    candidates = [
        path for path in conf_files() if "korealu.top" in path.read_text(errors="ignore")
    ]
    if not candidates:
        print("没有找到包含 korealu.top 的 nginx 配置", file=sys.stderr)
        return 1

    def score(path):
        text = path.read_text(errors="ignore")
        return (1 if "443" in text or "ssl" in text else 0, len(text))

    target = max(candidates, key=score)
    original = target.read_text()
    updated = patch(original)
    if updated is None:
        reload_nginx()
        print(f"已经配置为最新反向代理模式: {target}")
        return 0

    backup = target.with_name(target.name + ".lowcode.bak")
    backup.write_text(original)
    target.write_text(updated)
    try:
        reload_nginx()
    except subprocess.CalledProcessError:
        target.write_text(original)
        print(f"nginx 校验失败，已自动回滚恢复 {target}", file=sys.stderr)
        return 1
    print(f"已更新反向代理配置并平滑重载: {target}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
