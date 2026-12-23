// NEXUSWAVE-STUDIO - tests of the RDS editor: the text form, the rules of the node and the eight languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { LANGUAGES } from "../src/locales/index";
import { rdsCodes } from "../src/rds/charset";
import { emptyForm, NETWORK_DEFAULTS, parse, psFrames, serialize, validate, type Form } from "../src/rds/config";
import { PTY_NAMES, RDS_TEXTS } from "../src/rds/text";

// The same file as tests/vectors/station.rds of NEXUSWAVE-NODE-RDS.
const vector = readFileSync(new URL("vectors/station.rds", import.meta.url), "utf8").replaceAll("\r\n", "\n");

const small = (fields: Partial<Form["fields"]> = {}): Form => {
  const form = emptyForm();
  Object.assign(form.fields, { pi: "C201", ps: "NEXUS", pty: "10", tp: "1" }, fields);
  return form;
};
const codes = (form: Form): string[] => validate(form).map((problem) => problem.code);

test("the shared file is read, is valid and is written back as it was", () => {
  const read = parse(vector);
  assert.ok(read.ok);
  assert.deepEqual(validate(read.form), []);
  assert.equal(read.form.networks.length, 1);
  assert.equal(serialize(read.form), vector);
});

test("the character table is the one of RDS", () => {
  assert.deepEqual(rdsCodes("Aóñ$"), [0x41, 0x86, 0x9a, 0xab]);
  assert.deepEqual(rdsCodes("¤€"), [0x24, 0xa9]);
  assert.equal(rdsCodes("^"), null);
  assert.equal(rdsCodes("☃"), null);
  assert.equal(rdsCodes("a\rb"), null);
});

test("an unreadable or unknown line refuses the whole file", () => {
  for (const line of ["colour=red", "pi=c201", "pi=C20", "tp=2", "pty=-1", "af=98", "af=98.75", "af=98.7,", "clock_offset=1.5",
    "eon.ps=X", "noequals", "ps_mode=fast", "__proto__=1", "constructor=1"]) {
    assert.deepEqual(parse(`nexuswave-rds=1\n${line}\n`), { ok: false, line: 2 }, line);
  }
  assert.deepEqual(parse("nexuswave-rds=1\npi=C201\npi=C201\n"), { ok: false, line: 3 });
  assert.deepEqual(parse("nexuswave-rds=1\neon.pi=C202\neon.tp=1\neon.tp=1\n"), { ok: false, line: 4 });
  assert.equal(parse("pi=C201\n").ok, false);
  assert.equal(parse("").ok, false);
  assert.equal(parse(`nexuswave-rds=1\n${"\n".repeat(8192)}`).ok, false);
});

test("the rules of the node are applied with the same codes", () => {
  assert.deepEqual(codes(small()), []);
  assert.deepEqual(codes(small({ pi: "" })), ["pi_invalid"]);
  assert.deepEqual(codes(small({ pi: "0201" })), ["pi_invalid"]);
  assert.deepEqual(codes(small({ ps: "" })), []);
  assert.deepEqual(codes(small({ ps: "NINECHARS" })), ["ps_invalid"]);
  assert.deepEqual(codes(small({ ps_mode: "scroll" })), ["scroll_text_invalid"]);
  assert.deepEqual(codes(small({ scroll_step: "9", scroll_repeat: "1" })), ["scroll_step_invalid", "scroll_repeat_invalid"]);
  assert.deepEqual(codes(small({ radiotext: "a".repeat(65) })), ["radiotext_invalid"]);
  assert.deepEqual(codes(small({ pty: "32" })), ["pty_invalid"]);
  for (const af of ["87.5", "90.0,90.0", Array.from({ length: 26 }, (_, i) => (90 + i / 10).toFixed(1)).join(",")]) {
    assert.deepEqual(codes(small({ af })), ["af_invalid"], af);
  }
  assert.deepEqual(codes(small({ clock_offset: "29" })), ["clock_offset_invalid"]);
  assert.deepEqual(codes(small({ tp: "0", ta: "1" })), ["ta_without_tp"]);
  assert.deepEqual(validate(small({ af: "abc" })), [{ code: "format", key: "af" }]);
});

test("other networks are checked too", () => {
  const form = small({ tp: "0", ta: "1" });
  form.networks = [{ ...NETWORK_DEFAULTS, pi: "C202", tp: "1" }];
  assert.deepEqual(codes(form), []);
  form.networks = [form.networks[0]!, form.networks[0]!];
  assert.deepEqual(codes(form), ["eon_pi_invalid"]);
  form.networks = [{ pi: "C201", ps: "NINECHARS", tp: "0", ta: "1", pty: "40", af: "108.0", map: "98.7>200.0" }];
  assert.deepEqual(codes(form), ["eon_pi_invalid", "eon_ps_invalid", "eon_pty_invalid", "eon_ta_without_tp", "eon_af_invalid",
    "eon_map_invalid", "ta_without_tp"]);
  form.networks = Array.from({ length: 9 }, () => ({ ...NETWORK_DEFAULTS, pi: "C202" }));
  assert.ok(codes(form).includes("eon_too_many"));
});

test("a scrolling name moves through the text and ends with it", () => {
  assert.deepEqual(psFrames(small({ ps: "ABC" })), ["ABC     "]);
  const scroll = (scroll_text: string, scroll_step: string) => psFrames(small({ ps_mode: "scroll", scroll_text, scroll_step }));
  assert.deepEqual(scroll("ABCDEFGHIJ", "1"), ["ABCDEFGH", "BCDEFGHI", "CDEFGHIJ"]);
  assert.deepEqual(scroll("ABCDEFGHIJKLMNOPQ", "8"), ["ABCDEFGH", "IJKLMNOP", "JKLMNOPQ"]);
});

test("the editor has every text and the 32 programme types in the eight languages", () => {
  const keys = Object.keys(RDS_TEXTS.en);
  for (const language of Object.keys(LANGUAGES) as (keyof typeof LANGUAGES)[]) {
    assert.deepEqual(Object.keys(RDS_TEXTS[language]), keys, language);
    assert.ok(Object.values(RDS_TEXTS[language]).every((value) => value.length > 0), language);
    assert.equal(PTY_NAMES[language].length, 32, language);
    assert.equal(new Set(PTY_NAMES[language]).size, 32, language);
  }
});
