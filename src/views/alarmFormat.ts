// NEXUSWAVE-STUDIO - how the reading and the duration of an alarm are shown.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { HistoryEntry, Severity } from "../api/alarms";

/** A message of simulated readings ends with this mark (NEXUSWAVE-CORE). Older servers wrote it in round brackets. */
export const SIMULATED_MARK = "[simulated]";
const OLD_SIMULATED_MARK = "(simulated)";

/** The reading a message holds, without the mark, and whether it had it. */
export function readingOf(message: string | undefined): { reading: string; simulated: boolean } {
  const text = (message ?? "").trim();
  const mark = [SIMULATED_MARK, OLD_SIMULATED_MARK].find((item) => text.endsWith(item));
  return { reading: mark === undefined ? text : text.slice(0, -mark.length).trim(), simulated: mark !== undefined };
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

/** The entries of the history of one node and severity, with the place each has in the whole list. An empty filter takes all. */
export function filterHistory(history: readonly HistoryEntry[], node: string, severity: Severity | ""): { entry: HistoryEntry; index: number }[] {
  return history
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry }) => (node === "" || entry.node_id === node) && (severity === "" || entry.severity === severity));
}

/** A spreadsheet must not take a name that someone wrote for a formula. */
const cell = (value: string): string => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

/** The history as CSV, with times in UTC and how long each cleared alarm lasted, in seconds. */
export function historyCsv(history: readonly HistoryEntry[], rows: readonly { entry: HistoryEntry; index: number }[]): string {
  const lines = ["time_utc,node_id,code,severity,change,by,active_s"];
  for (const { entry, index } of rows) {
    const lasted = lastedMs(history, index);
    lines.push([new Date(entry.at_ms).toISOString(), entry.node_id, entry.code, entry.severity, entry.kind, entry.actor ?? "",
      lasted === null ? "" : String(Math.round(lasted / 1000))].map(cell).join(","));
  }
  return `${lines.join("\r\n")}\r\n`;
}
