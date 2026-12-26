// NEXUSWAVE-STUDIO - the e-mail and Telegram channels of the server. The password and the token are only written.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

export const SECURITY = ["starttls", "tls", "none"] as const;
export const CHANNELS = ["email", "telegram"] as const;
export type Channel = (typeof CHANNELS)[number];
export const RESULTS = ["off", "sent", "unreachable", "tls", "auth", "refused", "timeout"] as const;
export type Result = (typeof RESULTS)[number];
/** A test waits for the mail server: longer than a read. */
const TEST_TIMEOUT_MS = 90_000;

export interface Notices {
  kept: boolean;
  email: { enabled: boolean; host: string; port: number; security: (typeof SECURITY)[number]; user: string; from: string; to: string[]; password_set: boolean };
  telegram: { enabled: boolean; chats: string[]; token_set: boolean };
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isTexts = (value: unknown): boolean => Array.isArray(value) && value.every((item) => typeof item === "string");

export function parseNotices(body: unknown): Notices | null {
  if (!isObject(body) || !isObject(body.email) || !isObject(body.telegram) || typeof body.kept !== "boolean") return null;
  const { email, telegram } = body;
  const valid = [email.enabled, email.password_set, telegram.enabled, telegram.token_set].every((item) => typeof item === "boolean") &&
    [email.host, email.user, email.from].every((item) => typeof item === "string") && Number.isInteger(email.port) &&
    (SECURITY as readonly unknown[]).includes(email.security) && isTexts(email.to) && isTexts(telegram.chats);
  return valid ? (body as unknown as Notices) : null;
}

/** The entries of a list written with commas. */
export const entries = (text: string): string[] => text.split(",").map((item) => item.trim()).filter((item) => item !== "");

async function call(fetcher: typeof fetch, token: string, method: string, path: string, body?: unknown, timeout = REQUEST_TIMEOUT_MS): Promise<unknown> {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetcher(path, { method, headers, signal: AbortSignal.timeout(timeout), ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  if (!response.ok) throw new ApiError(response.status, "unknown");
  return response.json();
}

async function view(found: unknown): Promise<Notices> {
  const notices = parseNotices(found);
  if (notices === null) throw new ApiError(200, "unknown");
  return notices;
}

export const fetchNotices = async (token: string, fetcher: typeof fetch = fetch): Promise<Notices> =>
  view(await call(fetcher, token, "GET", "/api/v1/notices"));

export const saveNotices = async (change: Record<string, unknown>, token: string, fetcher: typeof fetch = fetch): Promise<Notices> =>
  view(await call(fetcher, token, "PUT", "/api/v1/notices", change));

export async function testNotice(channel: Channel, token: string, fetcher: typeof fetch = fetch): Promise<Result> {
  const found = await call(fetcher, token, "POST", "/api/v1/notices/test", { channel }, TEST_TIMEOUT_MS);
  const result = isObject(found) ? found.result : null;
  if (!(RESULTS as readonly unknown[]).includes(result)) throw new ApiError(200, "unknown");
  return result as Result;
}
