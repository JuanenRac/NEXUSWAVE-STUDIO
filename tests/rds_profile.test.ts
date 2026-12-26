// NEXUSWAVE-STUDIO - RDS profiles, presets, the ways of showing the name and the live texts.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import test from "node:test";
import { fetchLive, parseLive, testSource } from "../src/api/rdsLive";
import { emptyForm, parse, psFrames, serialize, validate } from "../src/rds/config";
import { LIVE_KEYS, liveText } from "../src/rds/liveText";
import { atLeast, hiddenInUse, loadPresets, loadProfile, loadPowerProfile, PROFILES, RDS_PROFILES, removePreset, savePreset, saveProfile } from "../src/rds/profile";
import { aligned, messageFrames, presentationOf } from "../src/rds/psModes";

const storage = () => {
  const map = new Map<string, string>();
  return { getItem: (key: string) => map.get(key) ?? null, setItem: (key: string, value: string) => void map.set(key, value) } as Storage;
};

test("each person keeps their profile and presets; a lower profile hides values and keeps them", () => {
  const store = storage();
  assert.equal(loadProfile("ana", store), "basic");
  saveProfile("ana", "advanced", store);
  assert.deepEqual([loadProfile("ana", store), loadProfile("luis", store)], ["advanced", "basic"]);
  assert.equal(atLeast("complete", "advanced") && !atLeast("basic", "intermediate"), true);
  savePreset("ana", { name: "day", settings: "a" }, store);
  savePreset("ana", { name: "day", settings: "b" }, store);
  assert.deepEqual(loadPresets("ana", store), [{ name: "day", settings: "b" }]);
  assert.deepEqual(removePreset("ana", "day", store), []);

  const form = emptyForm();
  form.fields.pi = "E2C1";
  form.fields.af = "98.7";
  form.fields.long_ps = "Radio";
  assert.deepEqual([hiddenInUse(form, "basic"), hiddenInUse(form, "intermediate"), hiddenInUse(form, "advanced")], [2, 1, 0]);
  assert.match(serialize(form), /af=98\.7\n[\s\S]*long_ps=Radio/);
});

test("rds2 is one more RDS profile: it shows all of complete, and the power timetable does not have it", () => {
  const store = storage();
  assert.deepEqual([...RDS_PROFILES], [...PROFILES, "rds2"]);
  assert.equal(atLeast("rds2", "complete"), true);
  for (const profile of PROFILES) assert.equal(atLeast(profile, "rds2"), false, profile);
  saveProfile("ana", "rds2", store);
  assert.equal(loadProfile("ana", store), "rds2");
  store.setItem("nexuswave.power.profile.ana", JSON.stringify("rds2"));
  assert.equal(loadPowerProfile("ana", store), "basic");
  const form = emptyForm();
  form.fields.long_ps = "Radio";
  assert.equal(hiddenInUse(form, "rds2"), 0);
});

test("names in turn are written one line each, read back and checked", () => {
  const form = emptyForm();
  form.fields.pi = "E2C1";
  form.fields.ps_mode = "frames";
  form.fields.scroll_text = "Morning news today";
  form.frames = messageFrames("page", form.fields.scroll_text, 3, "left");
  assert.deepEqual(validate(form), []);
  const text = serialize(form);
  assert.match(text, /ps_mode=frames\n[\s\S]*ps_frame=4:Morning\nps_frame=4:news\nps_frame=4:today\n/);
  const read = parse(text);
  assert.ok(read.ok);
  assert.deepEqual(read.form.frames, form.frames);
  assert.equal(presentationOf("frames", read.form.fields.scroll_text, read.form.frames), "page");
  assert.deepEqual(psFrames(read.form), ["Morning ", "news    ", "today   "]);
  assert.equal(presentationOf("frames", "", [{ repeat: "2", text: "A" }]), "dynamic");
  form.frames = [{ repeat: "1", text: "A" }];
  assert.deepEqual(validate(form).map((problem) => problem.code), ["ps_frame_invalid"]);
  assert.equal(parse("nexuswave-rds=1\nps_frame=A\n").ok, false);
  assert.equal(aligned("AB", "center"), "   AB");
});

test("every text of the profiles and live editor exists in the eight languages", () => {
  for (const language of ["en", "es", "de", "fr", "it", "ja", "zh", "pt"] as const) {
    const t = liveText(language);
    for (const key of LIVE_KEYS) assert.ok(t(key).length > 0 && (t(key) !== key || language === "en"), `${language} ${key}`);
  }
});

test("the live texts are asked with the session and a body that is not one is refused", async () => {
  assert.equal(parseLive({}), null);
  const seen: [string, RequestInit | undefined][] = [];
  const answer = (body: unknown) => async (path: unknown, init?: RequestInit) => {
    seen.push([String(path), init]);
    return new Response(JSON.stringify(body));
  };
  await assert.rejects(fetchLive("rds-1", "t", answer({}) as typeof fetch));
  await testSource({ id: "a" }, "nexuswave-rds=1\n", "t", answer({ ok: true, ps: null, radiotext: null }) as typeof fetch);
  assert.deepEqual(seen.map(([path]) => path), ["/api/v1/nodes/rds-1/rds-live", "/api/v1/rds-sources/test"]);
  assert.equal((seen[0][1]?.headers as Record<string, string>).authorization, "Bearer t");
});
