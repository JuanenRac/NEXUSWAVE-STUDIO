// NEXUSWAVE-STUDIO - pairing: what the server answers is checked and the text of the QR is the one the app reads.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanOrigin, pairingText, parsePairingCode, parsePairingSettings, savePairing } from "../src/api/pairing";
import { LANGUAGES } from "../src/locales/index";
import { qrMatrix } from "../src/qr";
import { PAIRING_TEXTS } from "../src/views/pairingText";

const made = { code: "a".repeat(32), expires_at_ms: 1, origin: "https://radio.local:18543", cert_fingerprint: "0".repeat(64) };

test("the text of the QR has its keys in order, fits and holds no secret", () => {
  assert.equal(pairingText(made), `nexuswave-pair:{"cert":"${"0".repeat(64)}","code":"${"a".repeat(32)}","origin":"https://radio.local:18543","v":1}`);
  assert.ok(pairingText({ ...made, cert_fingerprint: null }).startsWith('nexuswave-pair:{"cert":"",'));
  assert.ok(qrMatrix(pairingText(made)).length > 21);
});

test("only an https address is taken and only a well made answer", () => {
  assert.equal(cleanOrigin(" https://radio.local:18543/ "), "https://radio.local:18543");
  for (const bad of ["http://radio.local", "https://u@radio.local", "https://radio.local/x", "radio.local", ""]) assert.equal(cleanOrigin(bad), null, bad);
  assert.deepEqual(parsePairingCode(made), made);
  for (const bad of [null, { ...made, origin: "http://radio.local" }, { ...made, code: "a" }, { ...made, cert_fingerprint: "x" }]) assert.equal(parsePairingCode(bad), null);
  const settings = { pairing: false, discovery: false, kept: true, cert_fingerprint: null, discovery_port: 18545, public_port: 18543 };
  assert.deepEqual(parsePairingSettings(settings), settings);
  assert.equal(parsePairingSettings({ ...settings, pairing: "no" }), null);
});

test("a switch is sent with the session and a refusal is an error", async () => {
  const calls: [string, RequestInit][] = [];
  const fetcher = (async (path: string, init: RequestInit) => {
    calls.push([path, init]);
    return new Response("{}", { status: 403 });
  }) as unknown as typeof fetch;
  await assert.rejects(savePairing({ discovery: true }, "token", fetcher));
  assert.equal(calls[0][0], "/api/v1/pairing-settings");
  assert.equal(calls[0][1].method, "PUT");
  assert.equal(calls[0][1].body, '{"discovery":true}');
});

test("the eight languages have every text", () => {
  for (const language of Object.keys(LANGUAGES) as (keyof typeof PAIRING_TEXTS)[]) {
    const texts = PAIRING_TEXTS[language];
    assert.deepEqual(Object.keys(texts), Object.keys(PAIRING_TEXTS.en), language);
    for (const value of Object.values(texts)) assert.ok(value.length > 0, language);
    assert.ok(texts.scan.includes("{time}"), language);
  }
});
