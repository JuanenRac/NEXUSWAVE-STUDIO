// NEXUSWAVE-STUDIO - tests of the level meters: what is read, how the bars move and what is drawn without data.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fetchChain, parseChain, type ChainNode } from "../src/api/client";
import { LANGUAGES, type Language } from "../src/locales/index";
import { NodeMeters } from "../src/views/Meters";
import { DB_ZONES, dbPosition, glideAt, glideRest, glideTo, hold, HOLD_MS, ppm, swing, vuPosition, zoneOf } from "../src/instruments/ballistics";
import { METER_TEXTS } from "../src/views/meterText";

const node: ChainNode = {
  node_id: "ip-mpx-sim", level_dbfs: -8, clock_drift_ppm: 0, rtp: { received: 0, lost: 0, reordered: 0 },
  peak_limiter: { enabled: false, active: false }, rds: { pi: "E123", ps: "NEXUSSIM" }, updated_ms: 1,
};
const meters = {
  window_ms: 500,
  input: { left: { peak_dbfs: -6, rms_dbfs: -9 }, right: { peak_dbfs: -10.5, rms_dbfs: -13.4 }, silence: false, clipped_samples: 0 },
  mpx: { deviation_khz: 41.2, pilot_percent: 9, rds_percent: 2.6 },
};
const draw = (value: ChainNode, simulated: boolean, connected = true) =>
  renderToStaticMarkup(createElement(NodeMeters, { node: value, simulated, connected, language: "en" }));

test("the meters are asked for, and broken ones are dropped without losing the node", async () => {
  const urls: string[] = [];
  await fetchChain(async (url) => { urls.push(String(url)); return new Response(JSON.stringify({ simulated: true, nodes: [] })); }, null, true);
  assert.deepEqual(urls, ["/api/v1/chain?detail=meters"]);
  const read = (value: unknown) => parseChain({ simulated: true, nodes: [value] }).nodes[0]!;
  assert.deepEqual(read({ ...node, simulated: true, meters }).meters, meters);
  for (const bad of [{ window_ms: 0 }, { ...meters, input: { ...meters.input, left: { peak_dbfs: 3, rms_dbfs: 0 } } }, { ...meters, mpx: { pilot_percent: "9" } }]) {
    const found = read({ ...node, meters: bad });
    assert.equal(found.node_id, "ip-mpx-sim");
    assert.equal(found.meters, undefined, JSON.stringify(bad));
  }
});

test("the scale of the levels has green, amber and red zones and nothing sits at the floor", () => {
  assert.equal(dbPosition(null), 0);
  assert.equal(dbPosition(-120), 0);
  assert.equal(dbPosition(0), 1);
  assert.ok(dbPosition(-6) > dbPosition(-12) && dbPosition(-12) > dbPosition(-30));
  assert.deepEqual([-40, -12, -3].map((value) => zoneOf(DB_ZONES, value)), ["ok", "warn", "over"]);
});

test("a bar rises at once, falls slowly and holds its highest point", () => {
  assert.ok(ppm(-60, -10, 40) > -10.1);
  const fallen = ppm(-10, -40, 100);
  assert.ok(fallen < -10 && fallen > -13);
  let held = hold({ value: -60, at: 0 }, -10, 1000, 16);
  held = hold(held, -30, 1000 + HOLD_MS - 1, 16);
  assert.equal(held.value, -10);
  held = hold(held, -30, 1000 + HOLD_MS + 200, 200);
  assert.ok(held.value < -10);
});

test("readings slower than the screen are drawn without jumps", () => {
  const glide = glideTo(glideRest(-40), -10, 1000, 250);
  assert.deepEqual([1000, 1125, 1250, 9000].map((now) => glideAt(glide, now)), [-40, -25, -10, -10]);
});

test("the needle of the VU meter takes about 300 ms to get there and hardly overshoots", () => {
  let needle = { position: 0, speed: 0 };
  let highest = 0;
  for (let time = 16; time < 1000; time += 16) {
    needle = swing(needle, vuPosition(-18), 16);
    highest = Math.max(highest, needle.position);
    if (time === 144) assert.ok(needle.position < 0.9 * vuPosition(-18));
    if (time === 320) assert.ok(needle.position > 0.97 * vuPosition(-18));
  }
  assert.ok(highest < 1.03 * vuPosition(-18));
  assert.equal(vuPosition(null), 0);
  assert.equal(vuPosition(-12, -12), vuPosition(-18, -18));
});

test("the readings are written, computed ones marked, and without them the card says there is no data", () => {
  const live = draw({ ...node, meters }, true);
  assert.match(live, /SIMULATED/);
  for (const value of ["-6.0", "-10.5", "41.2", "9.0", "2.6"]) assert.ok(live.includes(`>${value}<`), value);
  const none = draw(node, false);
  assert.match(none, /No level data/);
  assert.doesNotMatch(none, /SIMULATED/);
  assert.doesNotMatch(none, /(ins-value|ins-gauge-value)"><span>-?\d/);
  // No audio has arrived: the input says so, and the composite is still read.
  const quiet = draw({ ...node, meters: { window_ms: 500, mpx: meters.mpx } }, true);
  assert.match(quiet, /Input: No level data/);
  assert.match(quiet, />41\.2</);
  // The server stopped answering: what was last read is not shown as current.
  const lost = draw({ ...node, meters }, true, false);
  assert.match(lost, /No new readings/);
  assert.doesNotMatch(lost, /(ins-value|ins-gauge-value)"><span>-?\d/);
});

test("the eight languages have every text of the meters", () => {
  const keys = Object.keys(METER_TEXTS.en);
  for (const language of Object.keys(LANGUAGES) as Language[]) {
    assert.deepEqual(Object.keys(METER_TEXTS[language]), keys, language);
    for (const value of Object.values(METER_TEXTS[language])) assert.ok(value.length > 0, language);
  }
});
