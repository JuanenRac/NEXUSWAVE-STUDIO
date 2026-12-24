// NEXUSWAVE-STUDIO - how the reading and the duration of an alarm are shown.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { HistoryEntry } from "../api/alarms";

/** NEXUSWAVE-MONITORING ends the message of an alarm of simulated readings with this mark. */
export const SIMULATED_MARK = "[simulated]";

/** The reading a message holds, without the mark, and whether it had it. */
export function readingOf(message: string | undefined): { reading: string; simulated: boolean } {
  const text = (message ?? "").trim();
  const simulated = text.endsWith(SIMULATED_MARK);
  return { reading: simulated ? text.slice(0, -SIMULATED_MARK.length).trim() : text, simulated };
}

/** "8 s", "2 min 5 s" or "3 h 20 min": the unit symbols are the same in the eight languages. */
export function duration(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000));
  if (seconds < 60) return `${seconds} s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
  return `${Math.floor(seconds / 3600)} h ${Math.floor(seconds / 60) % 60} min`;
}

/** For the "cleared" entry at `index` of a history that is newest first: how long the alarm was active.
 *  A change of severity raises it again, so the oldest "raised" since the previous "cleared" counts.
 *  Null when the entry is not a clearing or its beginning is no longer in the history. */
export function lastedMs(history: readonly HistoryEntry[], index: number): number | null {
  const end = history[index];
  if (end === undefined || end.kind !== "cleared") return null;
  let began: number | null = null;
  for (const entry of history.slice(index + 1)) {
    if (entry.node_id !== end.node_id || entry.code !== end.code) continue;
    if (entry.kind === "cleared") break;
    if (entry.kind === "raised") began = entry.at_ms;
  }
  return began === null ? null : end.at_ms - began;
}
