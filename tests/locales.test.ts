// NEXUSWAVE-STUDIO - tests of the texts.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { LANGUAGES, pickLanguage } from "../src/locales/index";

test("every language has every text", () => {
  const keys = Object.keys(LANGUAGES.en);
  assert.equal(Object.keys(LANGUAGES).length, 8);
  for (const [language, texts] of Object.entries(LANGUAGES)) {
    assert.deepEqual(Object.keys(texts), keys, language);
    assert.ok(Object.values(texts).every((text) => text.length > 0), language);
  }
});

test("an unknown language falls back to English", () => {
  assert.equal(pickLanguage("pt-PT"), "pt");
  assert.equal(pickLanguage("ru"), "en");
});
