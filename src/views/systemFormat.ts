// NEXUSWAVE-STUDIO - the figures of the server as parts used, and the filter of its log.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

export interface Share {
  /** 0 to 100. */
  percent: number;
  /** Nine tenths or more: worth looking at. */
  high: boolean;
}

/** The part used of a memory or a disk; null when a figure is missing or does not make sense. */
export function usedShare(total: number | null, free: number | null): Share | null {
  if (total === null || free === null || !(total > 0) || free < 0 || free > total) return null;
  const percent = Math.round(((total - free) / total) * 100);
  return { percent, high: percent >= 90 };
}

/** A temperature from which the board of the server is close to slowing down. */
export const HOT_C = 75;

export const LOG_LEVELS = ["info", "warn", "error"] as const;

/** Lines are "time level text". An empty level takes all; the search does not tell capitals apart. */
export function filterLog(lines: readonly string[], level: string, search: string): string[] {
  const wanted = search.trim().toLowerCase();
  return lines.filter((line) => (level === "" || line.split(" ")[1] === level) && (wanted === "" || line.toLowerCase().includes(wanted)));
}
