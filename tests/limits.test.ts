// NEXUSWAVE-STUDIO - deterministic tests of limits and failures of the settings, the client and the chain formats.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, fetchChain, fetchNodes, parseChain, parseNodes, type ChainNode } from "../src/api/client";
import { refreshInterval } from "../src/config";
import { formatDrift, formatLevel, limiterState, lossPercent } from "../src/views/chainFormat";

const node: ChainNode = {
  node_id: "ip-mpx-sim",
  level_dbfs: -9,
  clock_drift_ppm: 0,
  rtp: { received: 10, lost: 0, reordered: 0 },
  peak_limiter: { enabled: false, active: false },
  rds: { pi: "C201", ps: "NEXUS" },
  updated_ms: 0,
};

const kept = (change: Partial<ChainNode>) => parseChain({ nodes: [{ ...node, ...change }] }).nodes.length;

test("refresh interval: non finite, negative or missing minimums never go below the safe floor", () => {
  assert.equal(refreshInterval({ refreshMs: Number.POSITIVE_INFINITY, minRefreshMs: 1000 }), 1000);
  assert.equal(refreshInterval({ refreshMs: -50, minRefreshMs: 1000 }), 1000);
  assert.equal(refreshInterval({ refreshMs: 3000, minRefreshMs: 0 }), 3000);
  assert.equal(refreshInterval({ refreshMs: 500, minRefreshMs: 0 }), 1000);
  assert.equal(refreshInterval({ refreshMs: 3000, minRefreshMs: Number.NaN }), 3000);
  assert.equal(refreshInterval({ refreshMs: null, minRefreshMs: "2000" }), 1000);
  assert.equal(refreshInterval({ refreshMs: 1000, minRefreshMs: 1000 }), 1000);
});

test("nodes: entries that are null, not objects or with a non boolean online flag are dropped", () => {
  const good = { node_id: "a", online: false, last_message: "x" };
  assert.equal(parseNodes({ nodes: [null, 1, "a", [], { node_id: "b", online: "yes" }, { node_id: 3, online: true }, good] }).length, 1);
  assert.deepEqual(parseNodes([good]), []);
  assert.deepEqual(parseNodes({ nodes: {} }), []);
  assert.deepEqual(parseNodes(undefined), []);
  assert.deepEqual(parseNodes({ nodes: [] }), []);
});

test("chain: the limits of every field are inclusive where the contract says so", () => {
  assert.equal(kept({}), 1);
  assert.equal(kept({ level_dbfs: 0 }), 1);
  assert.equal(kept({ level_dbfs: -144 }), 1);
  assert.equal(kept({ level_dbfs: 0.001 }), 0);
  assert.equal(kept({ rds: { pi: "C201", ps: "" } }), 1);
  assert.equal(kept({ rds: { pi: "C201", ps: "EIGHTCHR" } }), 1);
  assert.equal(kept({ rds: { pi: "c201", ps: "A" } }), 0);
  assert.equal(kept({ rds: { pi: "C20", ps: "A" } }), 0);
  assert.equal(kept({ rds: { pi: "C2011", ps: "A" } }), 0);
  assert.equal(kept({ updated_ms: 0 }), 1);
  assert.equal(kept({ clock_drift_ppm: -250.5 }), 1);
});

test("chain: not a number values are refused", () => {
  assert.equal(kept({ level_dbfs: Number.NaN }), 0);
  assert.equal(kept({ level_dbfs: Number.NEGATIVE_INFINITY }), 0);
  assert.equal(kept({ clock_drift_ppm: Number.NaN }), 0);
  assert.equal(kept({ clock_drift_ppm: Number.POSITIVE_INFINITY }), 0);
  assert.equal(kept({ rtp: { received: Number.NaN, lost: 0, reordered: 0 } }), 0);
  assert.equal(kept({ rtp: { received: 1, lost: 0 } as ChainNode["rtp"] }), 0);
  assert.equal(kept({ peak_limiter: { enabled: "true", active: false } as unknown as ChainNode["peak_limiter"] }), 0);
  assert.equal(kept({ rds: null as unknown as ChainNode["rds"] }), 0);
  assert.equal(kept({ rds: [] as unknown as ChainNode["rds"] }), 0);
  assert.equal(kept({ node_id: 5 as unknown as string }), 0);
});

test("chain: only a real true marks the data as simulated, and a body that is not an object has no nodes", () => {
  assert.equal(parseChain({ simulated: "true", nodes: [] }).simulated, false);
  assert.equal(parseChain({ simulated: 1, nodes: [] }).simulated, false);
  assert.deepEqual(parseChain([node]), { simulated: false, nodes: [] });
  assert.deepEqual(parseChain(undefined), { simulated: false, nodes: [] });
  assert.deepEqual(parseChain("nodes"), { simulated: false, nodes: [] });
});

test("chain: the order of the valid nodes is kept", () => {
  const order = parseChain({ nodes: [{ ...node, node_id: "b" }, 7, { ...node, node_id: "a" }] }).nodes.map((item) => item.node_id);
  assert.deepEqual(order, ["b", "a"]);
});

test("client: a body that is not JSON on a successful answer is an error, not an empty list", async () => {
  await assert.rejects(fetchChain(async () => new Response("not json", { status: 200 })));
  await assert.rejects(fetchNodes(async () => new Response("", { status: 200 })));
});

test("client: a failing network is passed on and the requested paths are fixed", async () => {
  const paths: string[] = [];
  const broken = async (input: RequestInfo | URL): Promise<Response> => {
    paths.push(String(input));
    throw new TypeError("network down");
  };
  await assert.rejects(fetchNodes(broken), TypeError);
  await assert.rejects(fetchChain(broken), TypeError);
  assert.deepEqual(paths, ["/api/v1/nodes", "/api/v1/chain"]);
});

test("client: the status of every failing family is kept in the error", async () => {
  for (const status of [400, 404, 429, 500, 503]) {
    await assert.rejects(
      fetchNodes(async () => new Response(JSON.stringify({ error: "x" }), { status })),
      (error: unknown) => error instanceof ApiError && error.status === status && error.code === "x" && error.message.includes(String(status)),
    );
  }
});

test("formats: loss and number formats at their limits", () => {
  assert.equal(lossPercent({ ...node, rtp: { received: 0, lost: 5, reordered: 0 } }), 100);
  assert.equal(lossPercent({ ...node, rtp: { received: 1, lost: 1, reordered: 9 } }), 50);
  assert.equal(lossPercent({ ...node, rtp: { received: 99999, lost: 1, reordered: 0 } }), 0);
  assert.equal(formatLevel({ ...node, level_dbfs: 0 }), "0.0 dBFS");
  assert.equal(formatLevel({ ...node, level_dbfs: -120.04 }), "-120.0 dBFS");
  assert.equal(formatDrift({ ...node, clock_drift_ppm: 0.004 }), "+0.00 ppm");
  assert.equal(formatDrift({ ...node, clock_drift_ppm: 1234.567 }), "+1234.57 ppm");
});

test("formats: an enabled limiter that is active is told apart from a disabled one that reports activity", () => {
  assert.equal(limiterState({ ...node, peak_limiter: { enabled: true, active: true } }), "active");
  assert.equal(limiterState({ ...node, peak_limiter: { enabled: false, active: true } }), "off");
});
