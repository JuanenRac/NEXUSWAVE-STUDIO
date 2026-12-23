// NEXUSWAVE-STUDIO - the main and backup chains of the server. An order only selects a leg: nothing here switches RF on.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

export const LEGS = ["main", "backup"] as const;
export type Leg = (typeof LEGS)[number];
export const HEALTH = ["ok", "degraded", "failed", "unknown"] as const;
export type Health = (typeof HEALTH)[number];
export const LOCKS = ["flapping", "split_brain"] as const;
export type Lock = (typeof LOCKS)[number];
export const KINDS = [
  "leg_health", "switch", "override_set", "override_released", "locked", "unlocked", "no_usable_standby",
] as const;

export interface LegStatus {
  leg: Leg;
  health: Health;
  usable: boolean;
  reasons: string[];
}

export interface Event {
  sequence: number;
  time_ms: number;
  kind: (typeof KINDS)[number];
  reason: string;
  leg?: Leg;
  by?: string;
}

export interface Chain {
  chain_id: string;
  active: Leg;
  mode: "automatic" | "manual";
  locks: Lock[];
  last_switch_ms?: number;
  legs: LegStatus[];
  events: Event[];
}

export interface Redundancy {
  simulated: boolean;
  chains: Chain[];
}

export const NO_REDUNDANCY: Redundancy = { simulated: false, chains: [] };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const oneOf = (list: readonly string[], value: unknown): boolean => (list as readonly unknown[]).includes(value);

const isLegStatus = (value: unknown): boolean =>
  isObject(value) && oneOf(LEGS, value.leg) && oneOf(HEALTH, value.health) && typeof value.usable === "boolean" &&
  Array.isArray(value.reasons) && value.reasons.every((reason) => typeof reason === "string");

function isChain(value: unknown): value is Omit<Chain, "events"> {
  return (
    isObject(value) && typeof value.chain_id === "string" && /^[a-z0-9][a-z0-9-]{0,62}$/.test(value.chain_id) && oneOf(LEGS, value.active) &&
    (value.mode === "automatic" || value.mode === "manual") && Array.isArray(value.locks) && value.locks.every((lock) => oneOf(LOCKS, lock)) &&
    Array.isArray(value.legs) && value.legs.every(isLegStatus) && (value.last_switch_ms === undefined || Number.isFinite(value.last_switch_ms))
  );
}

/** Keeps only the chains that follow the contract of GET /api/v1/redundancy, whatever the server sends. */
export function parseChains(body: unknown): Redundancy {
  const list = isObject(body) && Array.isArray(body.chains) ? body.chains : [];
  return { simulated: isObject(body) && body.simulated === true, chains: list.filter(isChain).map((chain) => ({ ...chain, events: [] })) };
}

export function parseEvents(body: unknown): Event[] {
  const list = isObject(body) && Array.isArray(body.events) ? body.events : [];
  return list.filter((item): item is Event & Record<string, unknown> =>
    isObject(item) && Number.isFinite(item.sequence) && Number.isFinite(item.time_ms) && oneOf(KINDS, item.kind) && typeof item.reason === "string");
}

async function call(fetcher: typeof fetch, path: string, token: string | null, method = "GET", body?: unknown): Promise<unknown> {
  const headers: Record<string, string> = token === null ? {} : { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetcher(`/api/v1/redundancy${path}`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok) throw new ApiError(response.status, "unknown");
  return response.json();
}

export async function fetchRedundancy(fetcher: typeof fetch = fetch, token: string | null = null): Promise<Redundancy> {
  const found = parseChains(await call(fetcher, "", token));
  const chains = await Promise.all(
    found.chains.map(async (chain) => ({ ...chain, events: parseEvents(await call(fetcher, `/${chain.chain_id}/events`, token)) })),
  );
  return { simulated: found.simulated, chains };
}

export async function selectLeg(chainId: string, leg: Leg, token: string, fetcher: typeof fetch = fetch): Promise<void> {
  await call(fetcher, `/${encodeURIComponent(chainId)}/override`, token, "POST", { leg });
}

export async function releaseChain(chainId: string, token: string, fetcher: typeof fetch = fetch): Promise<void> {
  await call(fetcher, `/${encodeURIComponent(chainId)}/release`, token, "POST");
}

export async function unlockChain(chainId: string, token: string, fetcher: typeof fetch = fetch): Promise<void> {
  await call(fetcher, `/${encodeURIComponent(chainId)}/unlock`, token, "POST");
}
