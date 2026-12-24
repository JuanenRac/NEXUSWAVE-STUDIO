// NEXUSWAVE-STUDIO - times and the CSV of the emission log.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Entry, Silence } from "../api/emission";

/** h:mm:ss, the hours going on as far as needed. */
export function clock(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const two = (value: number): string => String(value).padStart(2, "0");
  return `${Math.floor(total / 3600)}:${two(Math.floor(total / 60) % 60)}:${two(total % 60)}`;
}

/** A field of a CSV. Names are typed by people: one that a spreadsheet would read as a formula is kept as text. */
function field(value: string | number | boolean): string {
  const text = String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export function emissionCsv(entries: Entry[]): string {
  const rows = entries.map((entry) => [
    new Date(entry.start_ms).toISOString(), entry.end_ms === undefined ? "" : new Date(entry.end_ms).toISOString(),
    entry.end_ms === undefined ? "" : Math.round((entry.end_ms - entry.start_ms) / 1000),
    entry.source, entry.source_name, entry.profile, entry.profile_name, entry.reason, entry.by ?? "", entry.interrupted, entry.simulated,
  ].map(field).join(","));
  return ["start,end,seconds,source,source_name,profile,profile_name,reason,by,interrupted,simulated", ...rows].join("\n") + "\n";
}

export function silenceCsv(silences: Silence[]): string {
  const rows = silences.map((entry) => [
    new Date(entry.start_ms).toISOString(), entry.end_ms === undefined ? "" : new Date(entry.end_ms).toISOString(),
    entry.end_ms === undefined ? "" : Math.round((entry.end_ms - entry.start_ms) / 1000), entry.node_id, entry.interrupted, entry.simulated,
  ].map(field).join(","));
  return ["start,end,seconds,node_id,interrupted,simulated", ...rows].join("\n") + "\n";
}
