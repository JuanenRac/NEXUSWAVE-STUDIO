// NEXUSWAVE-STUDIO - tests of the API client.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchChain, fetchNodes, parseNodes, REQUEST_TIMEOUT_MS } from "../src/api/client";

test("only real nodes are kept", () => {
  assert.deepEqual(parseNodes(null), []);
  assert.equal(parseNodes({ nodes: [{ node_id: "a", online: true }, { other: 1 }] }).length, 1);
});

test("an error of the server is an error", async () => {
  await assert.rejects(fetchNodes(async () => new Response("", { status: 500 })));
});

test("both requests carry a timeout signal of ten seconds", async () => {
  assert.equal(REQUEST_TIMEOUT_MS, 10_000);
  const seen: (AbortSignal | null | undefined)[] = [];
  const fetcher = (async (_url: unknown, init?: RequestInit) => {
    seen.push(init?.signal);
    return new Response(JSON.stringify({ nodes: [] }), { status: 200 });
  }) as typeof fetch;
  await fetchNodes(fetcher);
  await fetchChain(fetcher);
  assert.equal(seen.length, 2);
  for (const signal of seen) {
    assert.ok(signal instanceof AbortSignal);
    assert.equal(signal.aborted, false);
  }
});

test("a request cut off by its timeout is an error, for the nodes and for the chain", async () => {
  const timedOut = (async () => {
    throw new DOMException("timed out", "TimeoutError");
  }) as typeof fetch;
  await assert.rejects(fetchNodes(timedOut), { name: "TimeoutError" });
  await assert.rejects(fetchChain(timedOut), { name: "TimeoutError" });
});
