// NEXUSWAVE-STUDIO - the audio automation of the server: schedule, silence fallback, manual override and history. It only selects
// a source and a profile: nothing here switches RF on.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Day = (typeof DAYS)[number];
export const REASONS = ["default", "schedule", "silence", "manual"] as const;
export type Reason = (typeof REASONS)[number];
export const KINDS = [
  "change", "override_set", "override_released", "override_expired", "silence_fallback", "silence_recovered", "schedule_saved",
] as const;

export interface Item {
  id: string;
  name: string;
}

export interface Choice {
  source: string;
  profile: string;
}

export interface Entry extends Choice {
  id: string;
  name: string;
  days?: Day[];
  date?: string;
  start: string;
  end: string;
}

export interface Schedule {
  revision: number;
  time_zone: string;
  sources: Item[];
  profiles: Item[];
  default: Choice;
  entries: Entry[];
  silence: { enabled: boolean; threshold_dbfs: number; after_ms: number; recover_after_ms: number; fallback_source: string };
}

export interface State extends Choice {
  simulated: boolean;
  local_time: string;
  time_zone: string;
  reason: Reason;
  mode: "automatic" | "manual";
  override?: { by: string; until_ms?: number };
}

export interface Event extends Choice {
  sequence: number;
  time_ms: number;
  kind: (typeof KINDS)[number];
  reason: Reason;
  by?: string;
}

/** `state` is null when automation is off on the server. */
export interface Automation {
  state: State | null;
  schedule: Schedule | null;
  events: Event[];
}

export const NO_AUTOMATION: Automation = { state: null, schedule: null, events: [] };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isChoice = (value: unknown): value is Record<string, unknown> =>
  isObject(value) && typeof value.source === "string" && typeof value.profile === "string";
const oneOf = (list: readonly string[], value: unknown): boolean => (list as readonly unknown[]).includes(value);

export function parseState(body: unknown): State | null {
  if (!isChoice(body) || body.available !== true) return null;
  const valid = typeof body.local_time === "string" && typeof body.time_zone === "string" && oneOf(REASONS, body.reason) &&
    (body.mode === "automatic" || body.mode === "manual");
  return valid ? (body as unknown as State) : null;
}

const isItems = (value: unknown): boolean =>
  Array.isArray(value) && value.every((item) => isObject(item) && typeof item.id === "string" && typeof item.name === "string");

/** A schedule that does not follow the contract is not shown and so cannot be saved back half read. */
export function parseSchedule(body: unknown): Schedule | null {
  if (!isObject(body) || !isChoice(body.default) || !isObject(body.silence) || !Array.isArray(body.entries)) return null;
  const entry = (item: unknown): boolean =>
    isChoice(item) && typeof item.id === "string" && typeof item.name === "string" && typeof item.start === "string" &&
    typeof item.end === "string" &&
    (typeof item.date === "string" || (Array.isArray(item.days) && item.days.every((day) => oneOf(DAYS, day))));
  const valid = Number.isInteger(body.revision) && typeof body.time_zone === "string" && isItems(body.sources) &&
    isItems(body.profiles) && body.entries.every(entry) && typeof body.silence.fallback_source === "string";
  return valid ? (body as unknown as Schedule) : null;
}

export function parseEvents(body: unknown): Event[] {
  const list = isObject(body) && Array.isArray(body.events) ? body.events : [];
  return list.filter((item): item is Event & Record<string, unknown> =>
    isChoice(item) && Number.isFinite(item.sequence) && Number.isFinite(item.time_ms) && oneOf(KINDS, item.kind) && oneOf(REASONS, item.reason));
}

async function call(fetcher: typeof fetch, path: string, token: string | null, method = "GET", body?: unknown): Promise<unknown> {
  const headers: Record<string, string> = token === null ? {} : { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetcher(`/api/v1/automation${path}`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok) throw new ApiError(response.status, "unknown");
  return response.json();
}

export async function fetchAutomation(fetcher: typeof fetch = fetch, token: string | null = null): Promise<Automation> {
  const state = parseState(await call(fetcher, "", token));
  if (state === null) return NO_AUTOMATION;
  const [schedule, history] = await Promise.all([call(fetcher, "/schedule", token), call(fetcher, "/history", token)]);
  return { state, schedule: parseSchedule(schedule), events: parseEvents(history) };
}

export async function saveSchedule(schedule: Schedule, token: string, fetcher: typeof fetch = fetch): Promise<Schedule | null> {
  return parseSchedule(await call(fetcher, "/schedule", token, "PUT", schedule));
}

export async function selectByHand(choice: Choice, minutes: number | null, token: string, fetcher: typeof fetch = fetch): Promise<void> {
  await call(fetcher, "/override", token, "POST", { source: choice.source, profile: choice.profile, ...(minutes === null ? {} : { minutes }) });
}

export async function releaseOverride(token: string, fetcher: typeof fetch = fetch): Promise<void> {
  await call(fetcher, "/release", token, "POST");
}
