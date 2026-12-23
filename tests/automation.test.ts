// NEXUSWAVE-STUDIO - tests of the automation panel data.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchAutomation, NO_AUTOMATION, parseEvents, parseSchedule, parseState, saveSchedule, selectByHand, type Schedule } from "../src/api/automation";
import { ApiError } from "../src/api/client";
import { LANGUAGES } from "../src/locales/index";
import { dated, dayName, failureText, freeId, nameOf, newEntry, week } from "../src/views/automationFormat";
import { AUTOMATION_TEXTS } from "../src/views/automationText";

const state = {
  available: true, simulated: true, time_ms: 1, local_time: "2027-01-04 08:00", time_zone: "UTC", source: "program", profile: "day",
  reason: "schedule", mode: "automatic", silence_fallback: false,
};
const schedule: Schedule = {
  revision: 2, time_zone: "UTC", sources: [{ id: "program", name: "Program" }], profiles: [{ id: "day", name: "" }],
  default: { source: "program", profile: "day" },
  entries: [
    { id: "late", name: "Late", days: ["mon"], start: "20:00", end: "21:00", source: "program", profile: "day" },
    { id: "early", name: "Early", days: ["mon", "sun"], start: "06:00", end: "07:00", source: "program", profile: "day" },
    { id: "once", name: "Once", date: "2027-01-04", start: "09:00", end: "10:00", source: "program", profile: "day" },
  ],
  silence: { enabled: false, threshold_dbfs: -50, after_ms: 5000, recover_after_ms: 10000, fallback_source: "program" },
};
const event = { sequence: 1, time_ms: 1, kind: "change", source: "program", profile: "day", reason: "default" };

test("only what follows the contract is taken from the server", () => {
  assert.notEqual(parseState(state), null);
  assert.equal(parseState({ available: false, simulated: false }), null);
  assert.equal(parseState({ ...state, reason: "magic" }), null);
  assert.equal(parseState(null), null);
  assert.deepEqual(parseSchedule(schedule), schedule);
  assert.equal(parseSchedule({ ...schedule, entries: [{ id: "x" }] }), null);
  assert.equal(parseSchedule({ ...schedule, default: null }), null);
  assert.equal(parseEvents({ events: [event, { ...event, kind: "other" }, 3] }).length, 1);
  assert.deepEqual(parseEvents(null), []);
});

test("with automation off nothing else is asked, and on the three reads are made with the token", async () => {
  const asked: string[] = [];
  const answer = (body: unknown) => async (path: unknown, init?: RequestInit) => {
    asked.push(`${String(path)} ${(init?.headers as Record<string, string>).authorization ?? ""}`);
    return new Response(JSON.stringify(typeof body === "function" ? body(String(path)) : body));
  };
  assert.deepEqual(await fetchAutomation(answer({ available: false, simulated: false }), null), NO_AUTOMATION);
  assert.equal(asked.length, 1);
  asked.length = 0;
  const data = await fetchAutomation(
    answer((path: string) => (path.endsWith("/schedule") ? schedule : path.endsWith("/history") ? { events: [event] } : state)),
    "t",
  );
  assert.deepEqual([data.state?.source, data.schedule?.revision, data.events.length], ["program", 2, 1]);
  assert.deepEqual(asked.map((line) => line.endsWith("Bearer t")), [true, true, true]);
});

test("the writes send what was chosen and a refusal keeps its status", async () => {
  const sent: [string, string, unknown][] = [];
  const fetcher = async (path: unknown, init?: RequestInit) => {
    sent.push([init?.method ?? "", String(path), JSON.parse(String(init?.body))]);
    return new Response(JSON.stringify(schedule));
  };
  await selectByHand({ source: "program", profile: "day" }, null, "t", fetcher);
  await selectByHand({ source: "program", profile: "day" }, 5, "t", fetcher);
  await saveSchedule(schedule, "t", fetcher);
  assert.deepEqual(sent[0], ["POST", "/api/v1/automation/override", { source: "program", profile: "day" }]);
  assert.deepEqual(sent[1][2], { source: "program", profile: "day", minutes: 5 });
  assert.deepEqual(sent[2], ["PUT", "/api/v1/automation/schedule", schedule]);
  await assert.rejects(saveSchedule(schedule, "t", async () => new Response("{}", { status: 409 })), (failure) => (failure as ApiError).status === 409);
});

test("the calendar lists each day in order and the single dates apart", () => {
  const days = week(schedule);
  assert.deepEqual(days[0].entries.map((entry) => entry.id), ["early", "late"]);
  assert.deepEqual(days[6].entries.map((entry) => entry.id), ["early"]);
  assert.deepEqual(days[1].entries, []);
  assert.deepEqual(dated(schedule).map((entry) => entry.id), ["once"]);
  assert.equal(dayName("mon", "en"), "Monday");
  assert.equal(dayName("sun", "es"), "domingo");
});

test("names, new entries and the sentence of a refusal", () => {
  assert.equal(nameOf(schedule.sources, "program"), "Program");
  assert.equal(nameOf(schedule.profiles, "day"), "day");
  assert.equal(freeId([{ id: "entry-1" }], "entry"), "entry-2");
  assert.equal(newEntry(schedule).source, "program");
  const t = AUTOMATION_TEXTS.en;
  assert.deepEqual(
    [400, 409, 401, 403, 500].map((status) => failureText(new ApiError(status, "x"), t)),
    [t.rejected, t.conflict, t.denied, t.denied, t.failed],
  );
});

test("every text of the panel exists, with content, in the eight languages", () => {
  const keys = Object.keys(AUTOMATION_TEXTS.en);
  assert.deepEqual(Object.keys(AUTOMATION_TEXTS), Object.keys(LANGUAGES));
  for (const [language, texts] of Object.entries(AUTOMATION_TEXTS)) {
    assert.deepEqual(Object.keys(texts), keys, language);
    assert.ok(Object.values(texts).every((text) => text.length > 0), language);
  }
});
