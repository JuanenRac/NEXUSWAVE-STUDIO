// NEXUSWAVE-STUDIO - tests of the alarms and their catalogue.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { alarmText, CATALOGUE } from "../src/alarms/catalogue";
import { acknowledgeAlarm, fetchAlarms, parseAlarms } from "../src/api/alarms";
import { fetchAlarmSettings, parseAlarmSettings, saveAlarmLanguage } from "../src/api/alarmSettings";
import { ApiError } from "../src/api/client";
import { LANGUAGES, type Language } from "../src/locales/index";
import { duration, lastedMs, readingOf } from "../src/views/alarmFormat";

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

test("the reading, the person and the message of the server are kept when they are text", () => {
  const full = { ...active, message: "level_dbfs -70 [simulated]", acknowledged_by: "boss" };
  const told = { ...entry, kind: "acknowledged", actor: "boss" };
  assert.deepEqual(parseAlarms({ active: [full, { ...active, message: 1 }], history: [told, { ...entry, actor: {} }] }), { active: [full], history: [told] });
});

test("the mark of simulated readings is taken off the reading", () => {
  assert.deepEqual(readingOf("level_dbfs -70 [simulated]"), { reading: "level_dbfs -70", simulated: true });
  assert.deepEqual(readingOf("[simulated]"), { reading: "", simulated: true });
  assert.deepEqual(readingOf("temperature 70"), { reading: "temperature 70", simulated: false });
  assert.deepEqual(readingOf(undefined), { reading: "", simulated: false });
});

test("a cleared alarm says how long it was active", () => {
  const at = (kind: "raised" | "acknowledged" | "cleared", at_ms: number, code = "level_silence") => ({ node_id: "mpx-1", code, severity: "critical" as const, kind, at_ms });
  const history = [at("cleared", 200_000), at("raised", 90_000), at("raised", 80_000, "level_high"), at("acknowledged", 70_000), at("raised", 60_000), at("cleared", 50_000), at("raised", 10_000)];
  assert.equal(lastedMs(history, 0), 140_000);
  assert.equal(lastedMs(history, 5), 40_000);
  assert.equal(lastedMs(history, 1), null);
  assert.equal(lastedMs([at("cleared", 5)], 0), null);
  assert.deepEqual([duration(8_200), duration(125_000), duration(12_000_000), duration(-5)], ["8 s", "2 min 5 s", "3 h 20 min", "0 s"]);
});

test("the words of the server serve for a code the catalogue does not have, and the language of the screen is asked for", async () => {
  const sent = { title: "Camino B caído", action: "Revise el camino B." };
  assert.deepEqual(alarmText("made_up_code", "es", sent), sent);
  assert.notEqual(alarmText("level_silence", "es", sent).title, sent.title, "the catalogue comes first");
  assert.equal(parseAlarms({ active: [{ ...active, ...sent }, { ...active, title: 3 }], history: [] }).active.length, 1);
  const calls: string[] = [];
  await fetchAlarms(async (url) => (calls.push(String(url)), new Response('{"active":[],"history":[]}')), null, "es");
  assert.deepEqual(calls, ["/api/v1/alarms?lang=es"]);
});

test("the alarms of the RDS and network audio nodes have words of their own in every language", () => {
  for (const code of ["rds_emergency_warning", "audio_stream_lost", "audio_path_a_down", "audio_path_b_down"]) {
    assert.ok(Object.hasOwn(CATALOGUE, code), code);
    assert.notEqual(alarmText(code, "es").title, code);
    assert.notEqual(alarmText(code, "es").title, alarmText(code, "en").title);
  }
});

test("the language of the messages is read and set, and what is not an answer of it is refused", async () => {
  assert.deepEqual(parseAlarmSettings({ message_language: null }), { message_language: null });
  assert.equal(parseAlarmSettings({ message_language: "xx" }), null);
  assert.equal(parseAlarmSettings({}), null);
  let sentBody = "";
  const saved = await saveAlarmLanguage("de", "token", async (_url, init) => {
    sentBody = String(init?.body);
    return new Response('{"message_language":"de"}');
  });
  assert.deepEqual([saved.message_language, sentBody], ["de", '{"message_language":"de"}']);
  await assert.rejects(fetchAlarmSettings(null, async () => new Response("{}", { status: 404 })), ApiError);
});
