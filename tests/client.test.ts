// NEXUSWAVE-STUDIO - tests of the API client.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchNodes, parseNodes } from "../src/api/client";

test("only real nodes are kept", () => {
  assert.deepEqual(parseNodes(null), []);
  assert.equal(parseNodes({ nodes: [{ node_id: "a", online: true }, { other: 1 }] }).length, 1);
});

test("an error of the server is an error", async () => {
  await assert.rejects(fetchNodes(async () => new Response("", { status: 500 })));
});
