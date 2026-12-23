// NEXUSWAVE-STUDIO - the documented settings are the ones of the files.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("every setting of the configuration file is documented with its value", () => {
  const document = read("docs/CONFIGURATION.md");
  for (const [name, value] of Object.entries(JSON.parse(read("src/studio.config.json")) as Record<string, number>)) {
    assert.ok(document.includes(`\`${name}\` | ${value} |`), name);
  }
});

test("the addresses of development and of the container are the documented ones", () => {
  const install = read("docs/INSTALL.md");
  const vite = read("vite.config.ts");
  assert.ok(install.includes(`127.0.0.1:${/port: (\d+)/.exec(vite)?.[1]}`));
  const upstream = /NEXUSWAVE_SERVER_UPSTREAM=(\S+)/.exec(read("Dockerfile"))?.[1];
  assert.ok(upstream !== undefined && read("docs/CONFIGURATION.md").includes(upstream));
});
