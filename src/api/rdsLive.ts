// NEXUSWAVE-STUDIO - the live texts of the RDS of a node, as the server keeps them.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

export const FEATURES = ["ps", "radiotext", "sources", "interrupts", "slots", "replace", "clock", "frequency"] as const;
export type Feature = (typeof FEATURES)[number];

/** A row of one of the lists of a programme: flat values, as the form edits them. */
export type Row = Record<string, unknown>;

export interface Programme {
  enabled: boolean;
  off: Feature[];
  settings: string;
  radiotext: Row[];
  ps: Row[];
  language: string;
  frequency_mhz: number | null;
  slots: Row[];
  override: { slot: string; until_ms: number } | null;
  sources: Row[];
  interrupts: Row[];
  text_case: string;
  replace: Row[];
  delay_s: number;
}

export interface Live {
  programme: Programme;
  sent_ms: number | null;
  ps: string[] | null;
  radiotext: string | null;
  sources: { id: string; age_s: number | null; error: string | null; blocked: boolean }[];
  turn: { index: number; left_s: number; left_count: number | null } | null;
  clock_ok: boolean;
  slot: string | null;
  next: { at_ms: number; slot: string } | null;
  conflicts: [string, string][];
}

export interface Shown {
  ok?: boolean;
  error?: string;
  slot?: string | null;
  ps: string[] | null;
  radiotext: string | null;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const LISTS = ["radiotext", "ps", "slots", "sources", "interrupts", "replace", "off"] as const;

export function parseLive(body: unknown): Live | null {
  if (!isObject(body) || !isObject(body.programme) || !Array.isArray(body.sources) || !Array.isArray(body.conflicts)) return null;
  const programme = body.programme;
  const valid = typeof programme.enabled === "boolean" && typeof programme.settings === "string" &&
    LISTS.every((list) => Array.isArray(programme[list]));
  return valid ? (body as unknown as Live) : null;
}

async function call(path: string, method: string, token: string, body: unknown, fetcher: typeof fetch): Promise<unknown> {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetcher(path, {
    signal: AbortSignal.timeout(2 * REQUEST_TIMEOUT_MS),
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok) throw new ApiError(response.status, "unknown");
  return response.json();
}

const live = (body: unknown): Live => {
  const found = parseLive(body);
  if (found === null) throw new ApiError(200, "unknown");
  return found;
};
const path = (node: string): string => `/api/v1/nodes/${encodeURIComponent(node)}/rds-live`;

export const fetchLive = async (node: string, token: string, fetcher: typeof fetch = fetch): Promise<Live> =>
  live(await call(path(node), "GET", token, undefined, fetcher));
export const saveLive = async (node: string, programme: Programme, token: string, fetcher: typeof fetch = fetch): Promise<Live> =>
  live(await call(path(node), "PUT", token, programme, fetcher));
export const previewLive = async (programme: Programme, atMs: number, token: string, fetcher: typeof fetch = fetch): Promise<Shown> =>
  (await call("/api/v1/rds-live/preview", "POST", token, { at_ms: atMs, programme }, fetcher)) as Shown;
export const testSource = async (source: Row, settings: string, token: string, fetcher: typeof fetch = fetch): Promise<Shown> =>
  (await call("/api/v1/rds-sources/test", "POST", token, { source, settings }, fetcher)) as Shown;
