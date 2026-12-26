// NEXUSWAVE-STUDIO - the language of the alarm messages for the screens that choose none.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { LANGUAGES, type Language } from "../locales/index";
import { ApiError, readRequest, REQUEST_TIMEOUT_MS } from "./client";

export interface AlarmSettings {
  /** Null: the messages are sent as the nodes wrote them. */
  message_language: Language | null;
}

export function parseAlarmSettings(body: unknown): AlarmSettings | null {
  const found = (body as { message_language?: unknown } | null)?.message_language;
  return found === null || (typeof found === "string" && Object.hasOwn(LANGUAGES, found)) ? { message_language: found as Language | null } : null;
}

async function answerOf(response: Response): Promise<AlarmSettings> {
  const found = response.ok ? parseAlarmSettings(await response.json()) : null;
  if (found === null) throw new ApiError(response.status, "unknown");
  return found;
}

export async function fetchAlarmSettings(token: string | null, fetcher: typeof fetch = fetch): Promise<AlarmSettings> {
  return answerOf(await fetcher("/api/v1/alarm-settings", readRequest(token)));
}

export async function saveAlarmLanguage(language: Language | null, token: string, fetcher: typeof fetch = fetch): Promise<AlarmSettings> {
  return answerOf(await fetcher("/api/v1/alarm-settings", {
    method: "PUT",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ message_language: language }),
  }));
}
