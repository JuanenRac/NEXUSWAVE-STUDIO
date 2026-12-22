// NEXUSWAVE-STUDIO - the account calls, with fake answers and no network.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { AccountApi, parseAccounts, parseAudit, parseSession } from "../src/api/accounts";
import { ApiError } from "../src/api/client";
import { LANGUAGES } from "../src/locales/index";
import { ACCOUNT_TEXTS, accountFailure } from "../src/views/accountText";

function fake(status: number, body: unknown, token: string | null = null) {
  const seen: { url: string; init: RequestInit }[] = [];
  const fetcher = (async (url: string, init: RequestInit) => {
    seen.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  return { seen, api: new AccountApi(token, fetcher) };
}

test("signing in sends no token, and the code only when there is one", async () => {
  const { seen, api } = fake(200, { token: "t", name: "eva", role: "admin", totp: false });
  assert.equal((await api.login("eva", "secret words here", "")).role, "admin");
  await api.login("eva", "secret words here", "123456");
  assert.equal((seen[0].init.headers as Record<string, string>).authorization, undefined);
  assert.ok(!String(seen[0].init.body).includes("code"));
  assert.ok(String(seen[1].init.body).includes("123456"));
});

test("the other calls carry the token, and a name cannot change the route", async () => {
  const { seen, api } = fake(200, {}, "word");
  await api.remove("../x");
  await api.change("eva", { reset_2fa: true });
  assert.deepEqual(seen.map((call) => [call.init.method, call.url]), [["DELETE", "/api/v1/users/..%2Fx"], ["PATCH", "/api/v1/users/eva"]]);
  assert.equal((seen[0].init.headers as Record<string, string>).authorization, "Bearer word");
});

test("an error keeps its code and each has a sentence in the eight languages", async () => {
  const { api } = fake(401, { error: "code_required" });
  await assert.rejects(api.login("eva", "secret words here", ""), (error: ApiError) => error.code === "code_required");
  assert.equal(accountFailure(new ApiError(401, "code_required")), "codeRequired");
  assert.equal(accountFailure(new ApiError(500, "new")), "failed");
  assert.equal(accountFailure(new TypeError("no network")), "noServer");
  assert.deepEqual(Object.keys(ACCOUNT_TEXTS), Object.keys(LANGUAGES));
  for (const texts of Object.values(ACCOUNT_TEXTS)) {
    assert.deepEqual(Object.keys(texts), Object.keys(ACCOUNT_TEXTS.en));
    assert.ok(Object.values(texts).every((text) => text.length > 0));
  }
});

test("the recovery codes are read from the answers and an older server has none", async () => {
  const { seen, api } = fake(200, { recovery_codes: ["AAAA-BBBB-CCCC-DDDD", 7] }, "word");
  assert.deepEqual(await api.confirmSecondFactor("123456"), ["AAAA-BBBB-CCCC-DDDD"]);
  assert.deepEqual(await api.renewRecoveryCodes("secret words here"), ["AAAA-BBBB-CCCC-DDDD"]);
  assert.deepEqual(seen.map((call) => call.url), ["/api/v1/me/2fa/confirm", "/api/v1/me/2fa/recovery"]);
  assert.equal(await fake(200, { recovery_codes_left: 4 }).api.recoveryLeft(), 4);
  assert.equal(await fake(200, {}).api.recoveryLeft(), null);
  assert.equal(accountFailure(new ApiError(409, "not_on")), "notOn");
});

test("answers outside the contract are read with safe values", () => {
  assert.equal(parseSession({ token: "t", name: "eva", role: "root" }), null);
  assert.deepEqual(parseAccounts({ users: [null, { name: "eva", role: "observer" }] }), [{ name: "eva", role: "observer", totp: false }]);
  assert.deepEqual(parseAudit(null), { persistent: false, entries: [] });
});
