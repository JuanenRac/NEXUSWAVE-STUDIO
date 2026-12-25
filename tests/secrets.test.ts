// NEXUSWAVE-STUDIO - no field hides what is typed without an eye: only SecretInput makes one.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { LANGUAGES } from "../src/locales/index";
import { SECRET_WORDS } from "../src/views/SecretInput";

const root = new URL("../src/", import.meta.url);
const sources = readdirSync(root, { recursive: true, encoding: "utf-8" })
  .map((name) => name.replaceAll("\\", "/"))
  .filter((name) => /\.tsx?$/.test(name) && name !== "views/SecretInput.tsx");

/** An input type, written as an attribute or as a property, that hides what is typed. */
const HIDDEN = /\btype\s*(?:=(?!=)|:)\s*\{?[^\n;,}>]*["']password["']/;

test("every secret field is made by SecretInput, with its eye", () => {
  assert.ok(sources.length > 30);
  assert.ok(HIDDEN.test('<input type="password" />'));
  assert.ok(HIDDEN.test('<input type={seen ? "text" : "password"} />'));
  assert.deepEqual(sources.filter((name) => HIDDEN.test(readFileSync(new URL(name, root), "utf-8"))), []);
});

test("the eye has its words in the eight languages", () => {
  assert.deepEqual(Object.keys(SECRET_WORDS).sort(), Object.keys(LANGUAGES).sort());
});
