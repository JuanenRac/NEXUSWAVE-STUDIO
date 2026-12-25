// NEXUSWAVE-STUDIO - tests of the read token of the server.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { ApiError, cleanToken, fetchChain, fetchNodes } from "../src/api/client";
import { failureState, STATE_TEXT } from "../src/loadState";
import { LANGUAGES } from "../src/locales/index";

const readValue = "read-" + "r".repeat(24);

function recording(seen: { url: string; authorization?: string }[]): typeof fetch {
  return (async (url: unknown, init?: RequestInit) => {
    seen.push({ url: String(url), authorization: (init?.headers as Record<string, string> | undefined)?.authorization });
    return new Response(JSON.stringify({ nodes: [] }), { status: 200 });
  }) as typeof fetch;
}

test("both reads send the token as a bearer header and never in the address", async () => {
  const seen: { url: string; authorization?: string }[] = [];
  await fetchNodes(recording(seen), readValue);
  await fetchChain(recording(seen), readValue);
  assert.deepEqual(seen, [
    { url: "/api/v1/nodes", authorization: `Bearer ${readValue}` },
    { url: "/api/v1/chain", authorization: `Bearer ${readValue}` },
  ]);
});

test("without a token the reads carry no header", async () => {
  const seen: { url: string; authorization?: string }[] = [];
  await fetchNodes(recording(seen));
  await fetchChain(recording(seen), null);
  assert.deepEqual(seen.map((item) => item.authorization), [undefined, undefined]);
});

test("a typed token is trimmed, and one that cannot travel in a header is not taken", () => {
  assert.equal(cleanToken(`  ${readValue}\n`), readValue);
  for (const value of ["", "   ", "two words", "non-ascii-\u00f1", "a\u0000b"]) assert.equal(cleanToken(value), null, value);
});

test("a refused token and too many wrong ones have their own state and text", () => {
  assert.equal(failureState(new ApiError(401, "unauthorized")), "unauthorized");
  assert.equal(failureState(new ApiError(429, "too_many_attempts")), "limited");
  assert.equal(failureState(new ApiError(500, "unknown")), "error");
  for (const texts of Object.values(LANGUAGES)) {
    assert.ok(texts[STATE_TEXT.unauthorized].length > 0 && texts[STATE_TEXT.limited].length > 0);
  }
});

test("nothing but the theme, meter and RDS choices writes to the storage of the browser", () => {
  // theme/store.ts keeps the name of a theme and is tested in theme.test.ts; rds/profile.ts keeps the profile each person
  // chose for the RDS editor and their station presets; instruments/preferences.ts how the meters are shown. None ever holds a token.
  const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((name) => /\.tsx?$/.test(name) && !["theme/store.ts", "rds/profile.ts", "instruments/preferences.ts"].includes(name.replaceAll("\\", "/")));
  assert.ok(files.length > 0);
  assert.doesNotMatch(readFileSync(join("src", "theme", "store.ts"), "utf8"), /token|sessionStorage|indexedDB|document\.cookie/i);
  assert.doesNotMatch(readFileSync(join("src", "rds", "profile.ts"), "utf8"), /token|sessionStorage|indexedDB|document\.cookie/i);
  assert.doesNotMatch(readFileSync(join("src", "instruments", "preferences.ts"), "utf8"), /token|sessionStorage|indexedDB|document\.cookie/i);
  for (const name of files) {
    assert.doesNotMatch(readFileSync(join("src", name), "utf8"), /localStorage|sessionStorage|indexedDB|document\.cookie/, name);
  }
});
