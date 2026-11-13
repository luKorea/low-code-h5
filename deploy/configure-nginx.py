#!/usr/bin/env python3
"""把 /lowcode 挂进已有的 korealu.top 站点，不新建一套证书。"""

from __future__ import print_function

import subprocess
import sys
from pathlib import Path

MARKER = "location /lowcode/"
SNIPPET = """
    location = /lowcode {
        return 301 /lowcode/;
    }

    location /lowcode/ {
        root /var/www/korealu.top;
        try_files $uri $uri/ /lowcode/index.html;
    }
"""

SEARCH_ROOTS = (
    Path("/etc/nginx"),
    Path("/usr/local/nginx/conf"),
    Path("/www/server/panel/vhost/nginx"),
    Path("/www/server/nginx/conf"),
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
        insert_at = close_brace + shift
        updated = updated[:insert_at] + SNIPPET + updated[insert_at:]
        shift += len(SNIPPET)
        changed = True
    return updated if changed else None


def reload_nginx():
    subprocess.run(["nginx", "-t"], check=True)
    reloaded = subprocess.run(["nginx", "-s", "reload"])
    if reloaded.returncode == 0:
        return
    subprocess.run(["systemctl", "reload", "nginx"], check=True)


def main():
    candidates = [path for path in conf_files() if "korealu.top" in path.read_text(errors="ignore")]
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
        print(f"已经配置过: {target}")
        return 0

    backup = target.with_name(target.name + ".lowcode.bak")
    backup.write_text(original)
    target.write_text(updated)
    try:
        reload_nginx()
    except subprocess.CalledProcessError:
        target.write_text(original)
        print(f"nginx 校验失败，已恢复 {target}", file=sys.stderr)
        return 1
    print(f"已写入 {target}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
