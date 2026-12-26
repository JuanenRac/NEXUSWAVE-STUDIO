// NEXUSWAVE-STUDIO - simulated data is said once: one mark in a corner, in the eight languages, and nothing else repeats it.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LANGUAGES, type Language } from "../src/locales/index";
import { anySimulated, reportSimulated, SimulatedMark } from "../src/simulated";
import { NAV_TEXTS } from "../src/views/navText";

const sources = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((name) => /\.tsx?$/.test(name))
  .map((name) => ({ name: name.replaceAll("\\", "/"), text: readFileSync(join("src", name), "utf8") }));

const holding = (pattern: RegExp): string[] => sources.flatMap((file) => (file.text.match(pattern) ?? []).map(() => file.name));

test("the console draws the mark in one place only", () => {
  assert.deepEqual(holding(/<SimulatedMark\b/g), ["App.tsx"]);
  assert.deepEqual(holding(/nav\.simulated\b/g), ["App.tsx"]);
  assert.deepEqual(holding(/data-state="sim"|nx-statusbar-sim|nx-tile-sim|nx-sim-banner|nx-stage-sim|texts\.simulatedData|(?<![\w.])t\.simulated\b|t\("simulated(Banner)?"\)\}<\/span>/g), []);
});

test("the mark is drawn once, in each of the eight languages, and not at all when nothing is simulated", () => {
  const seen = new Set<string>();
  for (const language of Object.keys(LANGUAGES) as Language[]) {
    const label = NAV_TEXTS[language].simulated;
    const html = renderToStaticMarkup(createElement(SimulatedMark, { shown: true, label }));
    assert.equal(html.split('data-testid="simulated-mark"').length - 1, 1, language);
    assert.ok(html.includes(label), language);
    seen.add(label);
    assert.equal(renderToStaticMarkup(createElement(SimulatedMark, { shown: false, label })), "");
  }
  assert.equal(Object.keys(LANGUAGES).length, 8);
  assert.ok(seen.size >= 7);
});

test("any reading that is simulated keeps the mark, and it goes with the last one", () => {
  assert.equal(anySimulated(), false);
  reportSimulated("history", true);
  reportSimulated("network", true);
  reportSimulated("network", true);
  reportSimulated("history", false);
  assert.equal(anySimulated(), true);
  reportSimulated("network", false);
  assert.equal(anySimulated(), false);
});
