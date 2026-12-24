// NEXUSWAVE-STUDIO - tests of the themes.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { cssVariable, isChoice, resolveTheme, SYSTEM, THEMES, type Colors } from "../src/theme/catalogue";
import { loadChoice, saveChoice, THEME_KEY, type Store } from "../src/theme/store";
import { THEME_TEXTS, themeName } from "../src/theme/texts";
import { LANGUAGES } from "../src/locales/index";

/** Relative luminance and contrast ratio as WCAG 2 defines them. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

const css = readFileSync("src/tokens.css", "utf8");
const mem = (initial: Record<string, string> = {}): Store & { data: Record<string, string> } => {
  const data = { ...initial };
  return { data, getItem: (key) => data[key] ?? null, setItem: (key, value) => void (data[key] = value) };
};

test("the catalogue has many themes, each family dark and light, and two of high contrast", () => {
  assert.equal(THEMES.length, 18);
  assert.equal(new Set(THEMES.map((theme) => theme.id)).size, THEMES.length);
  for (const family of new Set(THEMES.map((theme) => theme.family))) {
    assert.deepEqual(THEMES.filter((theme) => theme.family === family).map((theme) => theme.mode), ["dark", "light"], family);
  }
  assert.deepEqual(THEMES.filter((theme) => theme.highContrast).map((theme) => theme.id), ["contrast-dark", "contrast-light"]);
  assert.equal(THEMES[0].id, "nexuswave");
});

test("every theme reaches the contrast of level AA, and the high contrast ones level AAA", () => {
  const readable: (keyof Colors)[] = ["text", "muted", "accent", "ok", "warn", "error"];
  for (const { id, colors, highContrast } of THEMES) {
    for (const value of Object.values(colors)) assert.match(value, /^#[0-9A-F]{6}$/, id);
    const minimum = highContrast ? 7 : 4.5;
    for (const ground of ["bg", "panel"] as const) {
      for (const name of readable) assert.ok(contrast(colors[name], colors[ground]) >= minimum, `${id}: ${name} on ${ground}`);
      // Borders of panels and fields.
      assert.ok(contrast(colors.line, colors[ground]) >= 3, `${id}: line on ${ground}`);
    }
    assert.ok(contrast(colors.onAccent, colors.accent) >= minimum, `${id}: onAccent`);
  }
});

test("the style sheet starts with the brand theme and names only colours the themes give", () => {
  const given = Object.keys(THEMES[0].colors).map(cssVariable);
  for (const used of css.matchAll(/var\((--nx-[a-z-]+)\)/g)) assert.ok(given.includes(used[1]), used[1]);
  const [dark, light] = css.split("@media (prefers-color-scheme: light)");
  for (const [block, theme] of [[dark, THEMES[0]], [light, THEMES[1]]] as const) {
    for (const [name, value] of Object.entries(theme.colors)) assert.ok(block.includes(`${cssVariable(name)}: ${value};`), `${theme.id}: ${name}`);
  }
});

test("each state has a shape of its own besides its colour", () => {
  const shape = (state: string) => css.match(new RegExp(`\\[data-state="${state}"\\]::before \\{ content: "([^"]+)"`))?.[1];
  // Online and offline are told by the shared badge, which carries its own shape.
  const badge = readFileSync("src/ui/components/StatusBadge.tsx", "utf8");
  assert.ok(badge.includes("\\u25cf") && badge.includes("\\u25cb"));
  assert.equal(new Set([shape("active"), shape("idle"), shape("off")].filter(Boolean)).size, 3);
  assert.match(css, /\[role="alert"\]::before \{ content:/);
});

test("following the system paints the brand theme, or high contrast when it is asked for", () => {
  assert.equal(resolveTheme(SYSTEM, { light: false, moreContrast: false }).id, "nexuswave");
  assert.equal(resolveTheme(SYSTEM, { light: true, moreContrast: false }).id, "nexuswave-light");
  assert.equal(resolveTheme(SYSTEM, { light: false, moreContrast: true }).id, "contrast-dark");
  assert.equal(resolveTheme(SYSTEM, { light: true, moreContrast: true }).id, "contrast-light");
  assert.equal(resolveTheme("ruby", { light: true, moreContrast: true }).id, "ruby");
  assert.equal(resolveTheme("gone", { light: false, moreContrast: false }).id, "nexuswave");
});

test("the choice is remembered, and only the name of a theme is ever stored", () => {
  const store = mem();
  assert.equal(loadChoice(store), "nexuswave");
  assert.equal(loadChoice(store, true), SYSTEM);
  saveChoice("ocean-light", store);
  assert.equal(loadChoice(store), "ocean-light");
  saveChoice("not-a-theme", store);
  assert.deepEqual(store.data, { [THEME_KEY]: "ocean-light" });
  assert.equal(loadChoice(mem({ [THEME_KEY]: "not-a-theme" })), "nexuswave");
  assert.ok(!isChoice(null));
});

test("a browser without storage still works", () => {
  const broken: Store = { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("full"); } };
  assert.equal(loadChoice(broken), "nexuswave");
  assert.doesNotThrow(() => saveChoice("amber", broken));
  assert.equal(loadChoice(null), "nexuswave");
});

test("the picker has every text in the eight languages and no two themes share a name", () => {
  const keys = Object.keys(THEME_TEXTS.en);
  assert.deepEqual(Object.keys(THEME_TEXTS).sort(), Object.keys(LANGUAGES).sort());
  for (const [language, texts] of Object.entries(THEME_TEXTS)) {
    assert.deepEqual(Object.keys(texts), keys, language);
    assert.ok(Object.values(texts).every((text) => text.length > 0), language);
    for (const mode of ["dark", "light"]) {
      const names = THEMES.filter((theme) => theme.mode === mode).map((theme) => themeName(theme, texts));
      assert.equal(new Set(names).size, names.length, `${language} ${mode}`);
    }
  }
});
