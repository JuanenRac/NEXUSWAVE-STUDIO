// NEXUSWAVE-STUDIO - network paths and report channels: what the server answers is checked and secrets are only sent.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchNetwork, parseNetwork, savePathAlarm } from "../src/api/network";
import { entries, parseNotices, saveNotices, testNotice } from "../src/api/notices";
import { LANGUAGES, type Language } from "../src/locales/index";
import { metricText } from "../src/views/Network";
import { NETWORK_TEXTS } from "../src/views/networkText";
import { NOTICE_TEXTS } from "../src/views/noticeText";

const node = { node_id: "ip-mpx", updated_ms: 1, simulated: false, path_down: true, metrics: { path_a_up: 1, path_b_up: 0, sync_error_us: -3.456, extra: 1 } };
const calls: [string, RequestInit][] = [];
const answer = (body: unknown, status = 200) =>
  (async (path: string, request: RequestInit) => (calls.push([path, request]), new Response(JSON.stringify(body), { status }))) as typeof fetch;

test("a missing metric is a dash, never a zero, and a silent path is said", () => {
  const found = parseNetwork({ path_alarm: true, nodes: [node, { node_id: 1 }] });
  assert.equal(found?.nodes.length, 1);
  const t = NETWORK_TEXTS.en;
  assert.equal(metricText(found!.nodes[0], "path_b_up", t), "silent");
  assert.equal(metricText(found!.nodes[0], "path_a_up", t), "receiving");
  assert.equal(metricText(found!.nodes[0], "sync_error_us", t), "-3.46");
  assert.equal(metricText(found!.nodes[0], "path_a_missed", t), "\u2014");
  assert.equal(parseNetwork({ path_alarm: "yes", nodes: [] }), null);
});

test("the readings and the switch use the routes of the contract", async () => {
  calls.length = 0;
  await fetchNetwork("t", answer({ path_alarm: true, nodes: [] }));
  await savePathAlarm(false, "s", answer({ path_alarm: false, nodes: [] }));
  assert.deepEqual(calls.map(([path, request]) => [path, request.method ?? "GET"]), [["/api/v1/network", "GET"], ["/api/v1/network", "PUT"]]);
  await assert.rejects(fetchNetwork("t", answer({}, 404)));
});

test("the channels are read without secrets, and a test says one of the known words", async () => {
  const view = {
    kept: true,
    email: { enabled: false, host: "", port: 587, security: "starttls", user: "", from: "", to: [], password_set: false },
    telegram: { enabled: false, chats: [], token_set: false },
  };
  assert.ok(parseNotices(view));
  assert.equal(parseNotices({ ...view, telegram: { enabled: false } }), null);
  calls.length = 0;
  await saveNotices({ telegram: { token: "1:a" } }, "s", answer(view));
  assert.equal(calls[0][0], "/api/v1/notices");
  assert.equal(await testNotice("email", "s", answer({ result: "auth" })), "auth");
  await assert.rejects(testNotice("email", "s", answer({ result: "who knows" })));
  assert.deepEqual(entries(" a@b.c , ,d@e.f"), ["a@b.c", "d@e.f"]);
});

test("the texts of both panels are in the eight languages", () => {
  for (const table of [NETWORK_TEXTS, NOTICE_TEXTS]) {
    for (const language of Object.keys(LANGUAGES) as Language[]) {
      assert.deepEqual(Object.keys(table[language]), Object.keys(table.en), language);
      assert.ok(Object.values(table[language]).every((text) => text.length > 0), language);
    }
  }
});
