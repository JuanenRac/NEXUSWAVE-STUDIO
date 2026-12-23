#!/usr/bin/env python3
"""NEXUSWAVE-STUDIO - copies the shared components of NEXUSWAVE-UI into src/ui/.

Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

    python tools/sync_ui.py            copy from the NEXUSWAVE-UI folder next to this one and write the lock
    python tools/sync_ui.py --check    only say which copies differ from that folder

The copy keeps the console buildable on its own. Edit the files in NEXUSWAVE-UI, never here: a test compares each
copy with the lock.
"""
from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / "NEXUSWAVE-UI" / "src"
TARGET = ROOT / "src" / "ui"
FILES = [
    "alarms.ts",
    "components.css",
    "languages.ts",
    "components/AlarmList.tsx",
    "components/LanguagePicker.tsx",
    "components/LoadNotice.tsx",
    "components/Panel.tsx",
    "components/StatusBadge.tsx",
    "theme/ThemePicker.tsx",
    "theme/catalogue.ts",
    "theme/texts.ts",
    "theme/themes.json",
]


def content(path: Path) -> bytes:
    return path.read_bytes().replace(b"\r\n", b"\n")


def main(argv: list[str]) -> int:
    if not SOURCE.is_dir():
        print(f"SYNC_UI=FAIL {SOURCE} is not there")
        return 1
    if "--check" in argv:
        stale = [name for name in FILES if not (TARGET / name).is_file() or content(TARGET / name) != content(SOURCE / name)]
        for name in stale:
            print(f"differs: {name}")
        print("SYNC_UI=" + ("FAIL" if stale else "PASS"))
        return 1 if stale else 0
    hashes = {}
    for name in FILES:
        data = content(SOURCE / name)
        (TARGET / name).parent.mkdir(parents=True, exist_ok=True)
        (TARGET / name).write_bytes(data)
        hashes[name] = hashlib.sha256(data).hexdigest()
    lock = {"source": "NEXUSWAVE-UI", "files": hashes}
    (TARGET / "ui.lock.json").write_text(json.dumps(lock, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"SYNC_UI=PASS {len(FILES)} files")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
