// NEXUSWAVE-STUDIO - the scales and the movement of the level meters. Pure: the time is always given.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

export type Zone = "ok" | "warn" | "over";

export interface Scale {
  min: number;
  max: number;
  /** Zones from the bottom up; each one ends where the next begins and the last at max. */
  zones: ReadonlyArray<readonly [from: number, zone: Zone]>;
  /** The values written beside the scale. */
  ticks: readonly number[];
  /** A value with a right range and not a level: the whole bar takes the colour of the zone it is in. */
  target?: boolean;
}

/** Audio level in dB relative to full scale: green up to -18, amber up to -6, red above. */
export const DBFS_SCALE: Scale = { min: -60, max: 0, zones: [[-60, "ok"], [-18, "warn"], [-6, "over"]], ticks: [0, -6, -12, -18, -30, -40, -50, -60] };
/** Peak deviation in kHz: 75 is the limit of the broadcast. */
export const DEVIATION_SCALE: Scale = { min: 0, max: 100, zones: [[0, "ok"], [70, "warn"], [75, "over"]], ticks: [0, 25, 50, 75, 100] };
/** Pilot in percent of 75 kHz: 8 to 10 is right. */
export const PILOT_SCALE: Scale = { min: 0, max: 12, zones: [[0, "warn"], [8, "ok"], [10, "warn"], [11, "over"]], ticks: [0, 4, 8, 10, 12], target: true };
/** RDS in percent of 75 kHz: 1.3 to 10 (1 to 7.5 kHz) is allowed; 2.7 is usual. */
export const RDS_SCALE: Scale = { min: 0, max: 10, zones: [[0, "warn"], [1.3, "ok"], [8, "warn"]], ticks: [0, 2, 4, 6, 8, 10], target: true };

/** Where a value falls on the scale, 0 at the bottom and 1 at the top; nothing is 0. */
export function position(scale: Scale, value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, (value - scale.min) / (scale.max - scale.min)));
}

export function zoneOf(scale: Scale, value: number): Zone {
  let zone = scale.zones[0]![1];
  for (const [from, next] of scale.zones) if (value >= from) zone = next;
  return zone;
}

/** How long the highest point is held, and how fast it and the bar come down, in scale heights per second. */
export const HOLD_MS = 1500;
export const FALL_PER_S = 0.35;
const ATTACK_MS = 40;

export interface Needle {
  shown: number;
  held: number;
  heldAt: number;
}

export const REST: Needle = { shown: 0, held: 0, heldAt: 0 };

/** The meter a moment later: it rises almost at once, falls slowly, and its highest point stays for a while. */
export function move(needle: Needle, target: number, nowMs: number, elapsedMs: number): Needle {
  const elapsed = Math.max(0, elapsedMs);
  const shown = target >= needle.shown
    ? needle.shown + (target - needle.shown) * Math.min(1, elapsed / ATTACK_MS)
    : Math.max(target, needle.shown - (FALL_PER_S * elapsed) / 1000);
  if (target >= needle.held) return { shown, held: target, heldAt: nowMs };
  if (nowMs - needle.heldAt <= HOLD_MS) return { shown, held: needle.held, heldAt: needle.heldAt };
  return { shown, held: Math.max(shown, needle.held - (FALL_PER_S * elapsed) / 1000), heldAt: needle.heldAt };
}
