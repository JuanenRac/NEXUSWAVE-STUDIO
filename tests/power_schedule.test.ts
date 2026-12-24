// NEXUSWAVE-STUDIO - the power timetable: what the profiles show and keep, the maximum, the calls and the texts.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import test from "node:test";
import { fetchPower, savePower, type PowerProgramme } from "../src/api/power";
import { LANGUAGES, type Language } from "../src/locales/index";
import { hiddenPower, newSlot, overMaximum, twoSlots } from "../src/rds/powerShape";
import { loadPowerProfile, savePowerProfile } from "../src/rds/profile";
import { powerText } from "../src/views/powerText";

const programme: PowerProgramme = {
  enabled: false, max_w: 100, default_w: 10, ramp_s: 30, override: { power_w: 5, until_ms: 1 },
  slots: [newSlot("08:00", "20:00", 80), { ...newSlot("20:00", "08:00", 40), days: [1] }, { ...newSlot("00:00", "06:00", 20), date_from: "2026-12-24" }],
};

test("a profile shows less than there is and says how much it keeps; nothing goes over the maximum", () => {
  assert.deepEqual([hiddenPower(programme, "basic"), hiddenPower(programme, "intermediate"), hiddenPower(programme, "advanced"), hiddenPower(programme, "complete")], [5, 3, 1, 0]);
  assert.deepEqual(twoSlots({ ...programme, slots: [] }).map((slot) => slot.power_w), [10, 10]);
  assert.equal(overMaximum(programme), false);
  assert.equal(overMaximum({ ...programme, max_w: 50 }), true);
});

test("the profile is kept apart for each person", () => {
  const kept = new Map<string, string>();
  const storage = { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value) } as unknown as Storage;
  savePowerProfile("boss", "complete", storage);
  assert.deepEqual([loadPowerProfile("boss", storage), loadPowerProfile("other", storage)], ["complete", "basic"]);
});

test("read with a token, saved with PUT, and texts in every language", async () => {
  const calls: [string, string | undefined][] = [];
  const answer = { programme, level_w: null, reason: null, next: null, clock_ok: true, simulated: true, changes: [] };
  const fetcher = (async (url: string, init: RequestInit) => {
    calls.push([url, init.method]);
    return new Response(JSON.stringify(answer));
  }) as unknown as typeof fetch;
  await fetchPower("tx 1", "read", fetcher);
  await savePower("tx-1", programme, "session", fetcher);
  assert.deepEqual(calls, [["/api/v1/nodes/tx%201/power-schedule", "GET"], ["/api/v1/nodes/tx-1/power-schedule", "PUT"]]);
  await assert.rejects(fetchPower("tx", "read", (async () => new Response("{}")) as unknown as typeof fetch));
  for (const language of Object.keys(LANGUAGES) as Language[]) assert.ok(powerText(language)("title"));
});
