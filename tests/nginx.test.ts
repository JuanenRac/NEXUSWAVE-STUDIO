// NEXUSWAVE-STUDIO - what the nginx of the container tells the server about a request.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const template = read("nginx/default.conf.template");
const dockerfile = read("Dockerfile");

/** The bodies of the locations that pass the request on to the server. */
const proxied = [...template.matchAll(/location [^{]+\{([^{}]*(?:\$\{\w+\}[^{}]*)*)\}/g)]
  .map((match) => match[1])
  .filter((body) => body.includes("proxy_pass"));

const sent = (body: string, header: string): string[] =>
  [...body.matchAll(new RegExp(`proxy_set_header\\s+${header}\\s+([^;]+);`, "gi"))].map((match) => match[1]);

test("every route to the server sends Host with its port and the address of the connection", () => {
  assert.equal(proxied.length, template.match(/proxy_pass/g)?.length);
  for (const body of proxied) {
    // $host drops the port, and the server compares Host with the Origin of the event socket.
    assert.deepEqual(sent(body, "Host"), ["$http_host"]);
    assert.deepEqual(sent(body, "X-Real-IP"), ["$remote_addr"]);
  }
});

test("nothing a client sends names its address", () => {
  assert.doesNotMatch(template, /\$http_x_|\$proxy_add_x_forwarded_for|real_ip_header|set_real_ip_from/);
});

test("the settings of the template have a default and are documented", () => {
  const document = read("docs/CONFIGURATION.md");
  const names = [...new Set([...template.matchAll(/\$\{(\w+)\}/g)].map((match) => match[1]))];
  assert.ok(names.includes("NEXUSWAVE_PROXY_SOURCE") && names.includes("NEXUSWAVE_LISTEN"));
  for (const name of names) {
    const value = new RegExp(`\\b${name}=(\\S+)`).exec(dockerfile)?.[1];
    assert.ok(value !== undefined, `${name} has no default in the Dockerfile`);
    assert.ok(document.includes(`\`${name}\` | \`${value}\` |`), `${name} is not documented`);
  }
});
