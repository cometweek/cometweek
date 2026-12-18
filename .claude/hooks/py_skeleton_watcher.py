"""Watch the project and fill every new empty .py file with its class skeleton.

Claude Code hooks only see files Claude writes, so this watcher covers files
created in an editor. It checks the project once per second.

Run: python .claude/hooks/py_skeleton_watcher.py
"""
import os
import time
from datetime import datetime
from pathlib import Path

from py_class_skeleton import fill_skeleton_if_empty

PROJECT_ROOT = Path(__file__).resolve().parents[2]
SKIP_DIRS = {".git", ".claude","node_modules", "__pycache__", ".next", "dist", "out", ".venv", "venv"}
INTERVAL_SECONDS = 1.0


def scan_once() -> None:
    for directory, subdirectories, files in os.walk(PROJECT_ROOT):
        subdirectories[:] = [name for name in subdirectories if name not in SKIP_DIRS]
        for name in files:
            if not name.endswith(".py"):
                continue
            path = Path(directory) / name
            try:
                if fill_skeleton_if_empty(path):
                    stamp = datetime.now().strftime("%H:%M:%S")
                    print(f"[{stamp}] {path.relative_to(PROJECT_ROOT)} 에 클래스 골격을 넣었습니다.", flush=True)
            except (OSError, UnicodeDecodeError):
                # 저장 중이거나 잠긴 파일은 다음 검사 때 다시 본다.
                continue


def main() -> None:
    print(f"py_skeleton_watcher: {PROJECT_ROOT} 감시 시작 (Ctrl+C로 종료)", flush=True)
    while True:
        scan_once()
        time.sleep(INTERVAL_SECONDS)


if __name__ == "__main__":
    main()
