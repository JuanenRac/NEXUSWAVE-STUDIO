// NEXUSWAVE-STUDIO - the profiles of the RDS editor, each person's choice, and the saved station settings (presets).
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
//
// A profile only chooses what is shown. What a lower profile hides is kept, saved and sent; who may send is a permission.

import { DEFAULTS, type Form, type Key } from "./config";

export const PROFILES = ["basic", "intermediate", "advanced", "complete"] as const;
export type Profile = (typeof PROFILES)[number];

// The RDS editor has one more: what "complete" shows and the RDS2 part, which the other four hide.
// Choosing it grants nothing and switches nothing on. The power timetable keeps the four above.
export const RDS_PROFILES = [...PROFILES, "rds2"] as const;
export type RdsProfile = (typeof RDS_PROFILES)[number];
/** The additional carriers of RDS2, in kHz. */
export const RDS2_CARRIERS_KHZ = [66.5, 71.25, 76] as const;

export const atLeast = (chosen: RdsProfile, needed: RdsProfile): boolean => RDS_PROFILES.indexOf(chosen) >= RDS_PROFILES.indexOf(needed);

const BASIC: Key[] = ["pi", "ps", "ps_mode", "radiotext", "pty", "tp", "ta"];
const INTERMEDIATE: Key[] = ["af", "clock", "clock_offset", "music", "scroll_text", "scroll_step", "scroll_repeat"];

// The timetable and "now playing" are advanced; UECP, free groups and open data are of the complete profile.
export const profileOf = (key: Key): Profile =>
  BASIC.includes(key) ? "basic" : INTERMEDIATE.includes(key) ? "intermediate" : key.startsWith("uecp") ? "complete" : "advanced";

/** How many settings that are in use are not shown with this profile. */
export function hiddenInUse(form: Form, chosen: RdsProfile): number {
  const keys = (Object.keys(DEFAULTS) as Key[]).filter((key) => !atLeast(chosen, profileOf(key)) && form.fields[key] !== DEFAULTS[key]);
  return keys.length + (atLeast(chosen, "advanced") ? 0 : form.networks.length + form.slots.length) +
    (atLeast(chosen, "complete") ? 0 : form.freeGroups.length + form.oda.length);
}

const read = <T>(storage: Storage | undefined, key: string, fallback: T, valid: (value: unknown) => value is T): T => {
  try {
    const value: unknown = JSON.parse(storage?.getItem(key) ?? "null");
    return valid(value) ? value : fallback;
  } catch {
    return fallback;
  }
};
const write = (storage: Storage | undefined, key: string, value: unknown): void => {
  try {
    storage?.setItem(key, JSON.stringify(value));
  } catch {
    // A browser that does not let the page store keeps the choice until the page is closed.
  }
};
export const browserStorage = (): Storage | undefined => {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
};

const isProfile = (value: unknown): value is Profile => (PROFILES as readonly unknown[]).includes(value);
const isRdsProfile = (value: unknown): value is RdsProfile => (RDS_PROFILES as readonly unknown[]).includes(value);
const profileKey = (user: string): string => `nexuswave.rds.profile.${user}`;
export const loadProfile = (user: string, storage = browserStorage()): RdsProfile => read(storage, profileKey(user), "basic", isRdsProfile);
export const saveProfile = (user: string, profile: RdsProfile, storage = browserStorage()): void => write(storage, profileKey(user), profile);

export interface Preset {
  name: string;
  /** The text form of the settings. */
  settings: string;
}

export const MAX_PRESETS = 32;
const isPresets = (value: unknown): value is Preset[] =>
  Array.isArray(value) && value.length <= MAX_PRESETS &&
  value.every((entry) => typeof (entry as Preset)?.name === "string" && typeof (entry as Preset)?.settings === "string");
const presetKey = (user: string): string => `nexuswave.rds.presets.${user}`;
export const loadPresets = (user: string, storage = browserStorage()): Preset[] => read(storage, presetKey(user), [], isPresets);

/** Saves under a name, replacing the preset of that name. The newest goes last; the oldest goes when there is no room. */
export function savePreset(user: string, preset: Preset, storage = browserStorage()): Preset[] {
  const list = [...loadPresets(user, storage).filter((entry) => entry.name !== preset.name), preset].slice(-MAX_PRESETS);
  write(storage, presetKey(user), list);
  return list;
}

export function removePreset(user: string, name: string, storage = browserStorage()): Preset[] {
  const list = loadPresets(user, storage).filter((entry) => entry.name !== name);
  write(storage, presetKey(user), list);
  return list;
}

/** The profile of the power timetable, chosen apart from the RDS one. */
const powerKey = (user: string): string => `nexuswave.power.profile.${user}`;
export const loadPowerProfile = (user: string, storage = browserStorage()): Profile => read(storage, powerKey(user), "basic", isProfile);
export const savePowerProfile = (user: string, profile: Profile, storage = browserStorage()): void => write(storage, powerKey(user), profile);
