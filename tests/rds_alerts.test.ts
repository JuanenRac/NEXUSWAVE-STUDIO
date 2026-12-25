// NEXUSWAVE-STUDIO - traffic messages and emergency warnings: off from the factory, never in a file, confirmed when sent.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { sendRds } from "../src/api/commands";
import { endWarning, parseAlerts, saveAlerts } from "../src/api/warnings";
import { LANGUAGES, type Language } from "../src/locales/index";
import { ewsMessageValid, tmcMessageValid, withAlarm } from "../src/rds/alerts";
import { alertFailure, ALERT_TEXT_KEYS, alertText } from "../src/rds/alertText";
import { emptyForm, parse, serialize, validate, type Form } from "../src/rds/config";

const form = (fields: Partial<Form["fields"]> = {}): Form => {
  const made = emptyForm();
  Object.assign(made.fields, { pi: "C201", ps: "NEXUS" }, fields);
  return made;
};
const codes = (made: Form): string[] => validate(made).map((problem) => problem.code);

test("nothing of them is written while they are off", () => {
  const off = form({ tmc_ltn: "17", ews_max_min: "5" });
  off.tmcMessages = ["12345:101:+1:0:0"];
  assert.doesNotMatch(serialize(off), /tmc|ews/);
  assert.deepEqual(codes(off), []);
});

test("settings that are on are written, read back and judged with the ranges of the engine", () => {
  const on = form({ tmc: "1", tmc_ltn: "17", tmc_provider: "ROADS", ews: "1", ews_id: "0AB" });
  on.tmcMessages = ["12345:101:+1:0:0", "2000:201:-2:3:1:3=17"];
  on.ewsMessages = ["1F:2222:3333"];
  assert.deepEqual(codes(on), []);
  const text = serialize(on);
  assert.match(text, /^tmc_message=2000:201:-2:3:1:3=17$/m);
  assert.doesNotMatch(text, /ews_max_min|ews_alarm/);
  const read = parse(text);
  assert.ok(read.ok);
  assert.deepEqual(read.form, on);
  assert.deepEqual(codes(form({ tmc: "1" })), ["tmc_invalid"]);
  assert.deepEqual(codes(form({ ews: "1", ews_max_min: "1441" })), ["ews_invalid"]);
  for (const bad of ["0:101:+0:0:0", "1:2048:+0:0:0", "1:101:+0:0:0:12=1", "1:101:0:0:0"]) assert.equal(tmcMessageValid(bad), false, bad);
  assert.equal(ewsMessageValid("20:0000:0000"), false);
  const taken = form({ tmc: "1", tmc_ltn: "1" });
  taken.freeGroups = [{ type: "8A", bits: "00", c: "0000", d: "0000" }];
  assert.deepEqual(codes(taken), ["free_group_invalid"]);
});

test("a file never carries an alarm, and one is added only to what is sent", () => {
  assert.equal(parse("nexuswave-rds=1\news=1\news_alarm=alarm\n").ok, false);
  assert.equal(parse("nexuswave-rds=1\news_alarm=off\n").ok, true);
  assert.match(withAlarm(serialize(form({ ews: "1" })), "test"), /\news_alarm=test\n$/);
});

test("the calls confirm only an alarm, switch and end", async () => {
  const sent: [string, string, string | undefined][] = [];
  const fetcher = (async (path: string, init?: RequestInit) => {
    sent.push([init?.method ?? "GET", path, init?.body as string | undefined]);
    return new Response(JSON.stringify({ tmc: false, ews: true, active: [{ sequence: 1 }] }));
  }) as typeof fetch;
  await sendRds("rds-1", "a", "t", fetcher);
  await sendRds("rds-1", "a", "t", fetcher, true);
  assert.deepEqual((await saveAlerts({ ews: true }, "t", fetcher)).active, []);
  await endWarning("rds-1", "t", fetcher);
  assert.deepEqual(sent, [
    ["POST", "/api/v1/nodes/rds-1/rds", '{"settings":"a"}'],
    ["POST", "/api/v1/nodes/rds-1/rds", '{"settings":"a","confirm":true}'],
    ["PUT", "/api/v1/rds-alerts", '{"ews":true}'],
    ["POST", "/api/v1/nodes/rds-1/rds-warning/end", undefined],
  ]);
  assert.equal(parseAlerts({ tmc: "no" }), null);
});

test("every text is there in the eight languages", () => {
  for (const language of Object.keys(LANGUAGES) as Language[]) {
    for (const key of ALERT_TEXT_KEYS) assert.ok(alertText(language)(key).length > 0, `${language} ${key}`);
    assert.equal(alertFailure(new Error("x"), language), null);
  }
});
