// NEXUSWAVE-STUDIO - the update calls, with fake answers and no network.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../src/api/client";
import { parsePlan, parseStatus, signatureHeader, UpdateApi } from "../src/api/update";
import { LANGUAGES } from "../src/locales/index";
import { codeText, failureText } from "../src/views/updateText";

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
