// NEXUSWAVE-STUDIO - the language codes of RDS: every code of ETSI TS 101 756, named and searchable.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { LANGUAGES, type Language } from "../src/locales/index";
import { LANGUAGE_CODES, languageChoices, languageCodeName } from "../src/rds/languageCodes";

test("has the codes 00 to 2B, the background sound and 45 to 7F, once each", () => {
  const expected = [...Array.from({ length: 0x2c }, (_, at) => at), 0x40, ...Array.from({ length: 0x7f - 0x45 + 1 }, (_, at) => 0x45 + at)];
  assert.deepEqual(LANGUAGE_CODES.map(([code]) => code), expected);
});

test("names every code in the eight languages and finds it by name or code", () => {
  for (const screen of Object.keys(LANGUAGES) as Language[]) {
    const list = languageChoices(screen);
    assert.equal(list.length, LANGUAGE_CODES.length);
    assert.equal(list[0]?.code, 0);
    assert.ok(list.every((item) => item.name.trim() !== ""));
  }
  assert.equal(languageCodeName(0x41, "en"), "Reserved code");
  assert.ok(languageChoices("es", "espanol").some((item) => item.code === 0x0a));
  assert.deepEqual(languageChoices("en", "7e").map((item) => item.code), [0x7e]);
});
