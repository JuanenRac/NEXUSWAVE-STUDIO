// NEXUSWAVE-STUDIO - pairing a phone by QR and discovery on the network, as the server keeps them.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

export interface PairingSettings {
  pairing: boolean;
  discovery: boolean;
  kept: boolean;
  cert_fingerprint: string | null;
  discovery_port: number;
  public_port: number;
}

export interface PairingCode {
  code: string;
  expires_at_ms: number;
  origin: string;
  cert_fingerprint: string | null;
}

const CODE = /^[A-Za-z0-9_-]{16,64}$/;
const FINGERPRINT = /^[0-9a-f]{64}$/;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isPrint = (value: unknown): boolean => value === null || (typeof value === "string" && FINGERPRINT.test(value));

/** `https://host[:port]` as a phone is to use it, or null when it is anything else. */
export function cleanOrigin(value: string): string | null {
  const text = value.trim();
  if (text.length > 200 || !/^[!-~]+$/.test(text)) return null;
  try {
    const url = new URL(text);
    if (url.protocol !== "https:" || url.username || url.password || !url.hostname || url.search || url.hash) return null;
    return url.pathname === "/" ? url.origin : null;
  } catch {
    return null;
  }
}

export function parsePairingSettings(body: unknown): PairingSettings | null {
  if (!isObject(body)) return null;
  const valid = [body.pairing, body.discovery, body.kept].every((item) => typeof item === "boolean") &&
    Number.isInteger(body.discovery_port) && Number.isInteger(body.public_port) && isPrint(body.cert_fingerprint);
  return valid ? (body as unknown as PairingSettings) : null;
}

export function parsePairingCode(body: unknown): PairingCode | null {
  if (!isObject(body)) return null;
  const valid = typeof body.code === "string" && CODE.test(body.code) && typeof body.origin === "string" &&
    cleanOrigin(body.origin) === body.origin && Number.isInteger(body.expires_at_ms) && isPrint(body.cert_fingerprint);
  return valid ? (body as unknown as PairingCode) : null;
}

/** The text of the QR, keys in alphabetical order, as the app reads it. It holds no password and no token. */
export function pairingText(made: PairingCode): string {
  return `nexuswave-pair:${JSON.stringify({ cert: made.cert_fingerprint ?? "", code: made.code, origin: made.origin, v: 1 })}`;
}

async function call<T>(fetcher: typeof fetch, token: string, method: string, path: string, parse: (body: unknown) => T | null, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetcher(path, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok) throw new ApiError(response.status, "unknown");
  const found = parse(await response.json());
  if (found === null) throw new ApiError(response.status, "unknown");
  return found;
}

export const fetchPairing = (token: string, fetcher: typeof fetch = fetch): Promise<PairingSettings> =>
  call(fetcher, token, "GET", "/api/v1/pairing-settings", parsePairingSettings);

export const savePairing = (change: { pairing?: boolean; discovery?: boolean }, token: string, fetcher: typeof fetch = fetch): Promise<PairingSettings> =>
  call(fetcher, token, "PUT", "/api/v1/pairing-settings", parsePairingSettings, change);

export const makePairingCode = (origin: string, token: string, fetcher: typeof fetch = fetch): Promise<PairingCode> =>
  call(fetcher, token, "POST", "/api/v1/pairing/code", parsePairingCode, { origin });
