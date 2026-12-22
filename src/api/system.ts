// NEXUSWAVE-STUDIO - health, logs, diagnostics and restart of the server.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

export interface Summary {
  version: string | null;
  uptimeS: number | null;
  memoryTotal: number | null;
  memoryFree: number | null;
  diskTotal: number | null;
  diskFree: number | null;
  temperatureC: number | null;
  storage: string | null;
  mqtt: string | null;
  updates: string | null;
  restart: boolean;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown): string | null => (typeof value === "string" ? value : null);
const amount = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);
const part = (value: unknown): Record<string, unknown> => (isObject(value) ? value : {});

/** Reads what is there; anything missing or of another kind is null. */
export function parseSummary(body: unknown): Summary {
  const system = part(part(body).system);
  const health = part(part(body).health);
  const memory = part(system.memory);
  const disk = part(system.disk);
  return {
    version: text(system.version),
    uptimeS: amount(system.uptime_s),
    memoryTotal: amount(memory.total),
    memoryFree: amount(memory.free),
    diskTotal: amount(disk.total),
    diskFree: amount(disk.free),
    temperatureC: amount(system.temperature_c),
    storage: text(health.storage),
    mqtt: text(health.mqtt),
    updates: text(health.updates),
    restart: health.restart === true,
  };
}

/** One line per entry: time, level and text. */
export function parseLogLines(body: unknown): string[] {
  const lines = part(body).lines;
  if (!Array.isArray(lines)) return [];
  return lines.filter(isObject).map((line) => `${text(line.at) ?? ""} ${text(line.level) ?? ""} ${text(line.text) ?? ""}`);
}

export class SystemApi {
  constructor(private readonly token: string, private readonly fetcher: typeof fetch = (input, init) => fetch(input, init)) {}

  private async call(path: string, init: RequestInit = {}): Promise<unknown> {
    const response = await this.fetcher(`/api/v1/system${path}`, {
      ...init,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: { authorization: `Bearer ${this.token}`, ...(init.headers as Record<string, string> | undefined) },
    });
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      // the status is all there is
    }
    if (!response.ok) throw new ApiError(response.status, (isObject(body) && text(body.error)) || "unknown");
    return body;
  }

  async summary(): Promise<Summary> {
    return parseSummary(await this.call(""));
  }

  async logs(): Promise<string[]> {
    return parseLogLines(await this.call("/logs?limit=500"));
  }

  /** The diagnostics file as the server gives it, ready to be saved. */
  async diagnostics(): Promise<string> {
    return JSON.stringify(await this.call("/diagnostics"), null, 2);
  }

  async restart(): Promise<void> {
    await this.call("/restart", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ confirm: "restart" }) });
  }
}
