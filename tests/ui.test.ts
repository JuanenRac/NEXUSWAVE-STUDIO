// NEXUSWAVE-STUDIO - the copy of the shared components has not been edited here.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { LANGUAGES } from "../src/locales/index";
import { LANGUAGE_NAMES } from "../src/ui/languages";

const folder = new URL("../src/ui/", import.meta.url);
const read = (name: string): string => readFileSync(new URL(name, folder), "utf8").replaceAll("\r\n", "\n");

test("every file of src/ui is the one the lock names", () => {
  const lock = JSON.parse(read("ui.lock.json")) as { files: Record<string, string> };
  const present = readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name !== "ui.lock.json")
    .map((entry) => `${entry.parentPath.replaceAll("\\", "/").split("/src/ui")[1]}/${entry.name}`.replace(/^\/+/, ""));
  assert.deepEqual(present.sort(), Object.keys(lock.files).sort());
  for (const [name, hash] of Object.entries(lock.files)) {
    assert.equal(createHash("sha256").update(read(name)).digest("hex"), hash, `${name}: edit it in NEXUSWAVE-UI and run tools/sync_ui.py`);
  }
});

test("the language selector offers the languages of the console", () => {
  assert.deepEqual(Object.keys(LANGUAGE_NAMES), Object.keys(LANGUAGES));
});
