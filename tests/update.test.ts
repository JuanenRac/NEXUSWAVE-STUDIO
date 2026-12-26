// NEXUSWAVE-STUDIO - the update calls, with fake answers and no network.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../src/api/client";
import { NodeFirmwareApi, parseFirmwareStatus } from "../src/api/nodeFirmware";
import { parsePlan, parseStatus, parseSystemStatus, signatureHeader, UpdateApi } from "../src/api/update";
import { LANGUAGES } from "../src/locales/index";
import { FIRMWARE_TEXTS } from "../src/views/nodeFirmwareText";
import { PACKAGE_TEXTS } from "../src/views/packagesText";
import { codeText, failureText, firmwareProblem, packageProblem } from "../src/views/updateText";

function fake(status: number, body: unknown) {
  const seen: { url: string; init: RequestInit }[] = [];
  const fetcher = (async (url: string, init: RequestInit) => {
    seen.push({ url, init });
    return new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  return { seen, api: new UpdateApi("admin-word", fetcher) };
}

test("every call carries the administrator token and goes to its route", async () => {
  const { seen, api } = fake(200, { upToDate: true, current: "0.0.2" });
  assert.equal(await api.check("server"), "0.0.2");
  await api.upload("studio", new Blob(["x"]), "c2ln");
  await api.apply("abc", "server");
  await api.rollback("studio", "studio");
  assert.deepEqual(seen.map((call) => call.url), ["/api/v1/update/check", "/api/v1/update/package?component=studio", "/api/v1/update/apply", "/api/v1/update/rollback"]);
  for (const call of seen) assert.equal((call.init.headers as Record<string, string>).authorization, "Bearer admin-word");
  assert.equal((seen[1].init.headers as Record<string, string>)["x-nexuswave-signature"], "c2ln");
});

test("an error answer keeps its code, and each code has a sentence", async () => {
  const { api } = fake(422, { error: "bad_signature" });
  await assert.rejects(api.status(), (error: ApiError) => error.status === 422 && error.code === "bad_signature");
  assert.equal(codeText("bad_signature"), "upBadSignature");
  assert.equal(codeText("something new"), "upFailed");
  assert.equal(failureText(new ApiError(503, "helper_unavailable")), "upNoHelper");
  assert.equal(failureText(new TypeError("no network")), "noServer");
  for (const code of ["unauthorized", "update_off", "too_soon", "unhealthy_rolled_back"]) assert.ok(LANGUAGES.pt[codeText(code)]);
});

test("a status outside the contract is read with safe values", () => {
  assert.equal(parseStatus(null).enabled, false);
  assert.equal(parseStatus({ enabled: "yes", components: [] }).enabled, false);
  assert.equal(parseStatus({ enabled: true }).components.server.installed, null);
  assert.equal(parsePlan({ id: "a", component: "kernel", version: "1", current: "0" }), null);
  assert.equal(parseStatus({ job: { component: "server", state: "odd" } }).job, null);
});

test("the signature file travels in base64, and what cannot be one is not sent", () => {
  assert.equal(signatureHeader('{"a":1}'), btoa('{"a":1}'));
  assert.equal(signatureHeader(""), null);
  assert.equal(signatureHeader("é"), null);
  assert.equal(signatureHeader("x".repeat(3000)), null);
});

test("the Debian packages are read with safe values and upgraded by the list that was seen", async () => {
  assert.equal(parseSystemStatus(null).enabled, false);
  assert.equal(parseSystemStatus({ enabled: true, report: { state: "odd" } }).report, null);
  const read = parseSystemStatus({ enabled: true, report: { state: "done", action: "list", digest: "d", packages: [{ name: "a", from: null, to: "2" }, { name: 3 }], reboot_required: true } });
  assert.deepEqual(read.report?.packages, [{ name: "a", from: null, to: "2" }]);
  assert.equal(read.report?.rebootRequired, true);
  const { seen, api } = fake(202, {});
  await api.systemCheck();
  await api.systemUpgrade("d", "system");
  assert.deepEqual(seen.map((call) => call.url), ["/api/v1/update/system/check", "/api/v1/update/system/upgrade"]);
  assert.deepEqual(JSON.parse(seen[1].init.body as string), { digest: "d", confirm: "system" });
});

test("a send to a node carries its certificate, and the image travels with its signature", async () => {
  const seen: { url: string; init: RequestInit }[] = [];
  const api = new NodeFirmwareApi("admin-word", (async (url: string, init: RequestInit) => {
    seen.push({ url, init });
    return new Response("{}", { status: 202 });
  }) as unknown as typeof fetch);
  await api.upload(new Blob(["x"]), "c2ln");
  await api.send({ plan: "p", node_id: "rds-1", confirm: "rds-1", host: "192.168.1.9", port: 443, fingerprint: "00", certificate: "-----BEGIN CERTIFICATE-----", password: "w" });
  assert.deepEqual(seen.map((call) => call.url), ["/api/v1/node-firmware/image", "/api/v1/node-firmware/send"]);
  assert.equal((seen[0].init.headers as Record<string, string>)["x-nexuswave-signature"], "c2ln");
  assert.equal(JSON.parse(seen[1].init.body as string).certificate, "-----BEGIN CERTIFICATE-----");
  assert.equal(parseFirmwareStatus(null).enabled, false);
  assert.equal(parseFirmwareStatus({ enabled: true, plan: { id: 1 }, job: { state: "odd" }, history: [{ state: "done", node_id: "a" }, 4] }).history.length, 1);
});

test("the answers about packages and firmware have a sentence in the eight languages", () => {
  for (const [language, texts] of Object.entries(LANGUAGES)) {
    const code = language as keyof typeof LANGUAGES;
    assert.deepEqual(Object.keys(PACKAGE_TEXTS[code]), Object.keys(PACKAGE_TEXTS.en));
    assert.deepEqual(Object.keys(FIRMWARE_TEXTS[code]), Object.keys(FIRMWARE_TEXTS.en));
    assert.ok([...Object.values(PACKAGE_TEXTS[code]), ...Object.values(FIRMWARE_TEXTS[code])].every((text) => text.length > 0));
    assert.equal(packageProblem(new ApiError(409, "plan_changed"), code, texts), PACKAGE_TEXTS[code].plan_changed);
    assert.equal(packageProblem(new ApiError(409, "busy"), code, texts), texts.upBusy);
    assert.equal(firmwareProblem(new ApiError(400, "bad_certificate"), code, texts), FIRMWARE_TEXTS[code].bad_certificate);
    assert.equal(firmwareProblem(new ApiError(502, "node_not_newer"), code, texts), `${FIRMWARE_TEXTS[code].refused}: not_newer`);
    assert.equal(firmwareProblem(new ApiError(403, "node_firmware_off"), code, texts), FIRMWARE_TEXTS[code].off);
  }
});
