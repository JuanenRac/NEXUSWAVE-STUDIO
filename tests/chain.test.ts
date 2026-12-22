// NEXUSWAVE-STUDIO - tests of the audio chain view data.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchChain, parseChain, type ChainNode } from "../src/api/client";
import { LANGUAGES } from "../src/locales/index";
import { formatDrift, formatLevel, LIMITER_TEXT, limiterState, lossPercent } from "../src/views/chainFormat";

const node: ChainNode = {
  node_id: "ip-mpx-sim",
  level_dbfs: -9.04,
  clock_drift_ppm: 3.5,
  rtp: { received: 990, lost: 10, reordered: 2 },
  peak_limiter: { enabled: true, active: false },
  rds: { pi: "C201", ps: "NEXUS" },
  updated_ms: 1000,
};

test("a node that follows the contract is kept and the flag of simulation is read", () => {
  const status = parseChain({ simulated: true, nodes: [node] });
  assert.equal(status.simulated, true);
  assert.deepEqual(status.nodes, [node]);
  assert.equal(parseChain({ nodes: [node] }).simulated, false);
});

test("anything else the server sends is dropped", () => {
  assert.deepEqual(parseChain(null), { simulated: false, nodes: [] });
  assert.deepEqual(parseChain({ nodes: "x" }).nodes, []);
  const broken: unknown[] = [
    { ...node, level_dbfs: 3 },
    { ...node, level_dbfs: "loud" },
    { ...node, rtp: { received: -1, lost: 0, reordered: 0 } },
    { ...node, rtp: { received: 1.5, lost: 0, reordered: 0 } },
    { ...node, rds: { pi: "zz99", ps: "A" } },
    { ...node, rds: { pi: "C201", ps: "NINECHARS" } },
    { ...node, peak_limiter: { enabled: true } },
    { ...node, updated_ms: -5 },
    { ...node, rtp: null },
    42,
  ];
  assert.equal(parseChain({ simulated: false, nodes: [...broken, node] }).nodes.length, 1);
});

test("the answer of the server is read and an error is an error", async () => {
  const ok = await fetchChain(async () => new Response(JSON.stringify({ simulated: true, nodes: [node] })));
  assert.equal(ok.nodes.length, 1);
  await assert.rejects(fetchChain(async () => new Response("", { status: 503 })));
});

test("the limiter is off, idle or active", () => {
  assert.equal(limiterState({ ...node, peak_limiter: { enabled: false, active: false } }), "off");
  assert.equal(limiterState({ ...node, peak_limiter: { enabled: true, active: false } }), "idle");
  assert.equal(limiterState({ ...node, peak_limiter: { enabled: true, active: true } }), "active");
  assert.equal(limiterState({ ...node, peak_limiter: { enabled: false, active: true } }), "off");
});

test("the loss is a share of the packets that were expected", () => {
  assert.equal(lossPercent(node), 1);
  assert.equal(lossPercent({ ...node, rtp: { received: 0, lost: 0, reordered: 0 } }), 0);
  assert.equal(lossPercent({ ...node, rtp: { received: 9999, lost: 1, reordered: 0 } }), 0.01);
});

test("level and drift are written with their units and sign", () => {
  assert.equal(formatLevel(node), "-9.0 dBFS");
  assert.equal(formatDrift(node), "+3.50 ppm");
  assert.equal(formatDrift({ ...node, clock_drift_ppm: -0.2 }), "-0.20 ppm");
  assert.equal(formatDrift({ ...node, clock_drift_ppm: 0 }), "0.00 ppm");
});

test("every text the chain view uses exists, with content, in the eight languages", () => {
  const used = [
    "chain", "simulatedData", "noChain", "noServer", "level", "clockDrift", "rtpReceived", "rtpLost", "rtpReordered",
    "limiter", "rdsPi", "rdsPs", "noPs", ...Object.values(LIMITER_TEXT),
  ];
  for (const [language, texts] of Object.entries(LANGUAGES)) {
    for (const key of used) {
      const value = (texts as Record<string, string | undefined>)[key];
      assert.ok(value !== undefined && value.length > 0, `${language}: ${key}`);
    }
  }
});

test("the three states of the limiter are told apart in every language", () => {
  for (const [language, texts] of Object.entries(LANGUAGES)) {
    const shown = new Set([texts.limiterOff, texts.limiterIdle, texts.limiterActive]);
    assert.equal(shown.size, 3, language);
  }
});
