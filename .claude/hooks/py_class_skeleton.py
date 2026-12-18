"""Apply .claude/rules/naming_convention.md to .py files.

- New/empty (or meaningless) .py file -> fill with the PascalCase class skeleton.
- File with code but without the expected class -> remind Claude of the rule.
- Skips __init__.py and controller files (*_controller.py, *-controller.py).

Used two ways:
- PostToolUse hook (stdin JSON) for files Claude writes.
- Imported by py_skeleton_watcher.py for files the user creates in an editor.
"""
import json
import re
import sys
from pathlib import Path

MEANINGLESS_CONTENT = {"", "_", "pass"}


def to_pascal_case(stem: str) -> str:
    return "".join(part[:1].upper() + part[1:] for part in stem.split("_") if part)


def is_target(path: Path) -> bool:
    name = path.name
    if path.suffix != ".py" or name == "__init__.py":
        return False
    # 훅·도구 스크립트가 있는 .claude 폴더는 프로젝트 코드가 아니므로 제외한다.
    if ".claude" in path.resolve().parts:
        return False
    return not (name.endswith("_controller.py") or name.endswith("-controller.py"))


def fill_skeleton_if_empty(path: Path) -> bool:
    """Write the class skeleton when the file has no meaningful content. Return True if written."""
    if not is_target(path) or not path.is_file():
        return False
    if path.read_text(encoding="utf-8").strip() not in MEANINGLESS_CONTENT:
        return False
    path.write_text(
        f"class {to_pascal_case(path.stem)}:\n\n    def __init__(self):\n        pass\n",
        encoding="utf-8",
        newline="\n",
    )
    return True


def main() -> None:
    payload = json.loads(sys.stdin.buffer.read().decode("utf-8"))
    path = Path(payload.get("tool_input", {}).get("file_path", ""))
    if not is_target(path) or not path.is_file():
        return

    class_name = to_pascal_case(path.stem)
    if fill_skeleton_if_empty(path):
        message = f"naming_convention: {path.name}에 class {class_name} 기본 골격을 넣었습니다."
    elif not re.search(rf"^class {re.escape(class_name)}\b", path.read_text(encoding="utf-8"), re.MULTILINE):
        message = (
            f"naming_convention: {path.name}에는 파일명을 파스칼 표기법으로 바꾼 "
            f"class {class_name}이 있어야 합니다. 클래스명을 맞추세요."
        )
    else:
        return

    sys.stdout.buffer.write(json.dumps({
        "hookSpecificOutput": {
            "hookEventName": "PostToolUse",
            "additionalContext": message,
        },
    }, ensure_ascii=False).encode("utf-8"))


if __name__ == "__main__":
    main()
