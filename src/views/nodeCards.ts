// NEXUSWAVE-STUDIO - what the card of a node says.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Alarm } from "../api/alarms";
import type { NodeState } from "../api/client";
import type { Language } from "../locales/index";

/** Offline first, then those with alarms, then by name. */
export function sortNodes(nodes: readonly NodeState[], active: readonly Alarm[]): NodeState[] {
  const alarms = (id: string): number => active.filter((alarm) => alarm.node_id === id).length;
  return [...nodes].sort((a, b) => Number(a.online) - Number(b.online) || alarms(b.node_id) - alarms(a.node_id) || a.node_id.localeCompare(b.node_id));
}

/** "12 seconds ago" in the language of the screen, or null when the time is not known. */
export function heardAgo(lastSeenMs: number | undefined, nowMs: number, language: Language): string | null {
  if (lastSeenMs === undefined || !Number.isFinite(lastSeenMs)) return null;
  const seconds = Math.max(0, Math.round((nowMs - lastSeenMs) / 1000));
  const format = new Intl.RelativeTimeFormat(language === "pt" ? "pt-PT" : language, { numeric: "always" });
  if (seconds < 60) return format.format(-seconds, "second");
  if (seconds < 3600) return format.format(-Math.floor(seconds / 60), "minute");
  if (seconds < 86_400) return format.format(-Math.floor(seconds / 3600), "hour");
  return format.format(-Math.floor(seconds / 86_400), "day");
}
