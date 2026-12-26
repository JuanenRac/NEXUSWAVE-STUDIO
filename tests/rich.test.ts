// NEXUSWAVE-STUDIO - tests of the richer drawings: the rings cut in parts, the band dial, the steps and the opening logo.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CharMeter } from "../src/visual/CharMeter";
import { DayClock } from "../src/visual/DayClock";
import { Donut } from "../src/visual/Donut";
import { FmDial, frequencyAt } from "../src/visual/FmDial";
import { Locked } from "../src/visual/Locked";
import { Splash } from "../src/visual/Splash";
import { Steps } from "../src/visual/Steps";

test("a ring cut in parts says each figure and the total, and an empty one draws no part", () => {
  const html = renderToStaticMarkup(createElement(Donut, { label: "Roles", parts: [{ key: "a", label: "Admin", value: 2 }, { key: "b", label: "Observer", value: 0 }] }));
  assert.match(html, />2<\/text>/);
  assert.match(html, /Observer<\/span><strong>0<\/strong>/);
  assert.equal(html.match(/nx-donut-part/g)?.length, 1);
  assert.doesNotMatch(renderToStaticMarkup(createElement(Donut, { label: "L", parts: [] })), /nx-donut-part/);
});

test("the band dial reads a point as a frequency of the FM band, to the tenth", () => {
  assert.equal(frequencyAt(-50), 87.6);
  assert.equal(frequencyAt(900), 107.9);
  assert.equal(frequencyAt(300), 97.8);
  const html = renderToStaticMarkup(createElement(FmDial, { label: "Frequencies", marks: [98.7], onRemove: () => undefined }));
  assert.match(html, /role="button"[^>]*aria-label="98.7 MHz"/);
  assert.doesNotMatch(renderToStaticMarkup(createElement(FmDial, { label: "Frequency" })), /nx-dial-needle/);
});

test("the meter of characters, the steps, the clock and the lock are drawn from what they are given", () => {
  assert.equal(renderToStaticMarkup(createElement(CharMeter, { used: 3, max: 8 })).match(/data-on/g)?.length, 3);
  assert.match(renderToStaticMarkup(createElement(Steps, { steps: [{ icon: "disk", label: "Save", state: "now" }] })), /data-state="now".*Save/);
  assert.doesNotMatch(renderToStaticMarkup(createElement(DayClock, { label: "Day", now: null, slots: [], centre: "Program" })), /nx-clock-hand/);
  assert.match(renderToStaticMarkup(createElement(Locked, { children: "Sign in" })), /<p>Sign in<\/p>/);
});

test("the opening screen shows the animated logo, which is a file of this console", () => {
  assert.match(renderToStaticMarkup(createElement(Splash)), /src="\/brand\/splash.svg"/);
  const file = new URL("../public/brand/splash.svg", import.meta.url);
  assert.ok(existsSync(file));
  const logo = readFileSync(file, "utf8");
  assert.match(logo, /@keyframes/);
  assert.match(logo, /prefers-reduced-motion/);
  assert.doesNotMatch(logo, /<script|href="https?:/);
});
