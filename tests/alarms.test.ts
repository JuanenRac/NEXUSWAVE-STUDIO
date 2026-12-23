// NEXUSWAVE-STUDIO - tests of the alarms and their catalogue.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { alarmText, CATALOGUE } from "../src/alarms/catalogue";
import { acknowledgeAlarm, fetchAlarms, parseAlarms } from "../src/api/alarms";
import { ApiError } from "../src/api/client";
import { LANGUAGES, type Language } from "../src/locales/index";

test("every code of the catalogue has a title and an action in the eight languages", () => {
  assert.ok(Object.keys(CATALOGUE).length > 0);
  for (const code of Object.keys(CATALOGUE)) {
    for (const language of Object.keys(LANGUAGES) as Language[]) {
      const { title, action } = alarmText(code, language);
      assert.ok(title.length > 0 && action.length > 0 && title !== code, `${code} ${language}`);
    }
  }
  assert.deepEqual(alarmText("made_up", "es"), { title: "made_up", action: "" });
  assert.deepEqual(alarmText("toString", "en"), { title: "toString", action: "" });
});

const active = { node_id: "mpx-1", code: "level_silence", severity: "critical", acknowledged: false, since_ms: 1, updated_ms: 1 };
const entry = { node_id: "mpx-1", code: "level_silence", severity: "critical", kind: "raised", at_ms: 1 };

test("only what follows the contract is kept", () => {
  assert.deepEqual(parseAlarms({ active: [active, null, { ...active, severity: "bad" }], history: [entry, { ...entry, kind: "x" }] }), {
    active: [active],
    history: [entry],
  });
  assert.deepEqual(parseAlarms(null), { active: [], history: [] });
});

test("the list is read with the token and an acknowledgement names node and code", async () => {
  const calls: [string, RequestInit][] = [];
  const answer = (status: number) =>
    (async (path: string, request: RequestInit) => (calls.push([path, request]), new Response(JSON.stringify({ active: [], history: [] }), { status }))) as typeof fetch;
  await fetchAlarms(answer(200), "t");
  await acknowledgeAlarm(active, "s", answer(200));
  assert.equal(calls[0][0], "/api/v1/alarms");
  assert.equal((calls[0][1].headers as Record<string, string>).authorization, "Bearer t");
  assert.deepEqual([calls[1][0], calls[1][1].method, calls[1][1].body], ["/api/v1/alarms/acknowledge", "POST", '{"node_id":"mpx-1","code":"level_silence"}']);
  await assert.rejects(acknowledgeAlarm(active, "s", answer(403)), (error) => error instanceof ApiError && error.status === 403);
});
