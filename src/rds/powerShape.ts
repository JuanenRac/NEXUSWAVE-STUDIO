// NEXUSWAVE-STUDIO - what each profile shows of a power timetable, and what it keeps out of sight.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { PowerProgramme, PowerSlot } from "../api/power";
import { atLeast, type Profile } from "./profile";

export const newSlot = (from: string, to: string, power_w: number): PowerSlot => ({ enabled: true, days: [], from, to, priority: 1, power_w });

/** The two time slots of the Basic profile; missing ones start at the usual power. */
export function twoSlots(programme: PowerProgramme): PowerSlot[] {
  const usual = [newSlot("08:00", "20:00", programme.default_w), newSlot("20:00", "08:00", programme.default_w)];
  return usual.map((slot, index) => programme.slots[index] ?? slot);
}

/** How many settings in use the profile does not show. */
export function hiddenPower(programme: PowerProgramme, profile: Profile): number {
  let count = 0;
  if (!atLeast(profile, "intermediate")) count += Math.max(0, programme.slots.length - 2) + programme.slots.filter((slot) => slot.days.length > 0).length;
  if (!atLeast(profile, "advanced")) count += programme.slots.filter((slot) => slot.date_from || slot.date_to).length + (programme.override === null ? 0 : 1);
  if (!atLeast(profile, "complete") && programme.ramp_s > 0) count += 1;
  return count;
}

/** Whether some power asked for is over the maximum: the server refuses the whole timetable. */
export const overMaximum = (programme: PowerProgramme): boolean =>
  programme.default_w > programme.max_w || programme.slots.some((slot) => slot.power_w > programme.max_w) || (programme.override?.power_w ?? 0) > programme.max_w;
