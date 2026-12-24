// NEXUSWAVE-STUDIO - tests of the level meters: what is read, how the bars move and what is drawn without data.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fetchChain, parseChain, type ChainNode } from "../src/api/client";
import { LANGUAGES, type Language } from "../src/locales/index";
import { NodeMeters } from "../src/views/Meters";
import { DBFS_SCALE, HOLD_MS, move, position, REST, zoneOf } from "../src/views/meterScale";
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

test("the scale has green, amber and red zones and nothing sits at the bottom", () => {
  assert.equal(position(DBFS_SCALE, undefined), 0);
  assert.equal(position(DBFS_SCALE, -120), 0);
  assert.equal(position(DBFS_SCALE, 0), 1);
  assert.equal(position(DBFS_SCALE, -30), 0.5);
  assert.deepEqual([-40, -12, -3].map((value) => zoneOf(DBFS_SCALE, value)), ["ok", "warn", "over"]);
});

test("a bar rises at once, falls slowly and holds its highest point", () => {
  let needle = move(REST, 0.8, 1000, 40);
  assert.equal(needle.shown, 0.8);
  needle = move(needle, 0.2, 1100, 100);
  assert.ok(needle.shown < 0.8 && needle.shown > 0.7);
  assert.equal(needle.held, 0.8);
  needle = move(needle, 0.2, 1000 + HOLD_MS + 100, 100);
  assert.ok(needle.held < 0.8);
  needle = move(needle, 0.2, 60_000, 60_000);
  assert.deepEqual([needle.shown, needle.held], [0.2, 0.2]);
});

test("the readings are written, computed ones marked, and without them the card says there is no data", () => {
  const live = draw({ ...node, meters }, true);
  assert.match(live, /SIMULATED/);
  for (const value of ["-6.0", "-10.5", "41.2", "9.0", "2.6"]) assert.ok(live.includes(`>${value}<`), value);
  const none = draw(node, false);
  assert.match(none, /No level data/);
  assert.doesNotMatch(none, /SIMULATED/);
  assert.doesNotMatch(none, /nx-meter-value">-?\d/);
  // No audio has arrived: the input says so, and the composite is still read.
  const quiet = draw({ ...node, meters: { window_ms: 500, mpx: meters.mpx } }, true);
  assert.match(quiet, /Input: No level data/);
  assert.match(quiet, />41\.2</);
  // The server stopped answering: what was last read is not shown as current.
  const lost = draw({ ...node, meters }, true, false);
  assert.match(lost, /No new readings/);
  assert.doesNotMatch(lost, /nx-meter-value">-?\d/);
});

test("the eight languages have every text of the meters", () => {
  const keys = Object.keys(METER_TEXTS.en);
  for (const language of Object.keys(LANGUAGES) as Language[]) {
    assert.deepEqual(Object.keys(METER_TEXTS[language]), keys, language);
    for (const value of Object.values(METER_TEXTS[language])) assert.ok(value.length > 0, language);
  }
});
