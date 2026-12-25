// NEXUSWAVE-STUDIO - what changes the RDS while a station is on air: live inputs, free groups, open data and timetable.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
//
// The keys and rules of docs/LIVE.md of NEXUSWAVE-AUDIO-DSP (core/rds_config.hpp). Everything is off from the factory.
// The UECP and "now playing" inputs have no password.

import { rdsCodes } from "./charset";

export const INPUT_DEFAULTS = {
  uecp: "0",
  uecp_port: "5401",
  uecp_allow: "",
  uecp_pi: "0",
  uecp_site: "0",
  uecp_encoder: "0",
  uecp_psn: "0",
  now_playing: "0",
  now_playing_port: "5402",
  now_playing_allow: "",
  now_playing_format: "{artist} - {title}",
  now_playing_rtplus: "0",
  now_playing_hold: "600",
};
export type InputKey = keyof typeof INPUT_DEFAULTS;

/** The code told for a number that cannot be read or is out of range. */
export const INPUT_CODES = {
  uecp_port: "input_port_invalid",
  now_playing_port: "input_port_invalid",
  uecp_site: "uecp_address_invalid",
  uecp_encoder: "uecp_address_invalid",
  uecp_psn: "uecp_address_invalid",
  now_playing_hold: "now_playing_invalid",
} as const;

export const MAX_FREE_GROUPS = 16;
export const MAX_ODA = 4;
export const MAX_SLOTS = 16;

const within = (value: string, lowest: number, highest: number): boolean => /^-?\d{1,5}$/.test(value) && Number(value) >= lowest && Number(value) <= highest;

const ipv4OrEmpty = (value: string): boolean => {
  if (value === "") return true;
  const parts = value.split(".");
  return parts.length === 4 && parts.every((part) => /^\d+$/.test(part) && Number(part) <= 255);
};

const textFits = (text: string, maximum: number): boolean => {
  const codes = rdsCodes(text.normalize("NFC"));
  return codes !== null && codes.length <= maximum;
};
// UTF-8 of at most 32 bytes without control characters.
const longFits = (text: string): boolean => {
  const value = text.normalize("NFC");
  return new TextEncoder().encode(value).length <= 32 && ![...value].some((c) => c < " " || c === "\u007f");
};

export function inputProblems(f: Record<InputKey, string>): string[] {
  const found: string[] = [];
  if (!within(f.uecp_port, 1, 65535) || !within(f.now_playing_port, 1, 65535) || Number(f.uecp_port) === Number(f.now_playing_port)) found.push("input_port_invalid");
  if (!ipv4OrEmpty(f.uecp_allow) || !ipv4OrEmpty(f.now_playing_allow)) found.push("input_allow_invalid");
  if (!within(f.uecp_site, 0, 1023) || !within(f.uecp_encoder, 0, 63) || !within(f.uecp_psn, 0, 255)) found.push("uecp_address_invalid");
  if (f.now_playing_format === "" || !longFits(f.now_playing_format) || !within(f.now_playing_hold, 0, 86400)) found.push("now_playing_invalid");
  return found;
}

// ------------------------------------------------------------------------------------------ free groups and open data

/** A group the station writes itself. `type` is a number and a version, such as 8A; block C is not used by version B. */
export interface FreeGroup {
  type: string;
  bits: string;
  c: string;
  d: string;
}
/** An open data application announced by group 3A. */
export interface Oda {
  type: string;
  aid: string;
  message: string;
}

/** The types a station may fill; some only while the settings do not use them. */
export const FREE_TYPES = ["1A", "1B", "5A", "5B", "6A", "6B", "7A", "7B", "8A", "8B", "9A", "9B", "11A", "11B", "12A", "12B", "13A", "13B"];

export const freeTypeAllowed = (
  f: { ecc: string; lic: string; rtplus_title: string; rtplus_artist: string; now_playing_rtplus: string; tmc: string; ews: string; ews_id: string },
  type: string,
): boolean => {
  if (!FREE_TYPES.includes(type)) return false;
  if (type === "1A") return f.ecc === "" && f.lic === "" && !(f.ews === "1" && f.ews_id !== "");
  // Traffic messages travel in 8A and emergency warnings in 9A.
  if (type === "8A" && f.tmc === "1") return false;
  if (type === "9A" && f.ews === "1") return false;
  // RadioText Plus travels in 11A.
  if (type === "11A") return f.rtplus_title === "" && f.rtplus_artist === "" && f.now_playing_rtplus !== "1";
  return true;
};

const GROUP_TYPE = /^(\d{1,2})([AB])$/;
const WORD = /^[0-9A-F]{4}$/;
const BITS = /^[0-9A-F]{2}$/;
const typeOf = (text: string): string | null => {
  const found = GROUP_TYPE.exec(text);
  return found === null || Number(found[1]) > 15 ? null : `${Number(found[1])}${found[2]}`;
};

export const freeReadable = (group: FreeGroup): boolean =>
  typeOf(group.type) !== null && BITS.test(group.bits) && parseInt(group.bits, 16) <= 31 && (group.type.endsWith("B") || WORD.test(group.c)) && WORD.test(group.d);
export const freeValue = (group: FreeGroup): string =>
  (group.type.endsWith("B") ? [group.type, group.bits, group.d] : [group.type, group.bits, group.c, group.d]).join(":");
export function parseFree(value: string): FreeGroup | null {
  const parts = value.split(":");
  const type = typeOf(parts[0]);
  if (type === null || parts.length !== (type.endsWith("B") ? 3 : 4)) return null;
  const group = { type, bits: parts[1], c: type.endsWith("B") ? "0000" : parts[2], d: parts[parts.length - 1] };
  return freeReadable(group) ? group : null;
}

export const odaReadable = (application: Oda): boolean => typeOf(application.type) !== null && WORD.test(application.aid) && WORD.test(application.message);
export const odaValue = (application: Oda): string => [application.type, application.aid, application.message].join(":");
export function parseOda(value: string): Oda | null {
  const parts = value.split(":");
  const type = typeOf(parts[0]);
  if (type === null || parts.length !== 3) return null;
  const application = { type, aid: parts[1], message: parts[2] };
  return odaReadable(application) ? application : null;
}

/** A sequence may name a type the station has a free group of, version A. */
export const sequenceFreeType = (groups: FreeGroup[], type: number): boolean => groups.some((group) => group.type === `${type}A`);

// ------------------------------------------------------------------------------------------------------- timetable

/** One entry. An empty text or choice leaves what the station has; equal times are the whole day. */
export interface Slot {
  days: string;
  from: string;
  to: string;
  on: string;
  ps: string;
  radiotext: string;
  ptyn: string;
  long_ps: string;
  pty: string;
  tp: string;
  ta: string;
  music: string;
}
export type SlotKey = Exclude<keyof Slot, "days">;

export const newSlot = (): Slot => ({ days: "1234567", from: "00:00", to: "00:00", on: "1", ps: "", radiotext: "", ptyn: "", long_ps: "", pty: "", tp: "", ta: "", music: "" });
export const SLOT_KEYS = Object.keys(newSlot()).filter((key) => key !== "days") as SlotKey[];

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const choice = (value: string): boolean => value === "0" || value === "1";

export function slotReadable(key: SlotKey, value: string): boolean {
  if (key === "from" || key === "to") return TIME.test(value);
  if (key === "pty") return within(value, 0, 255);
  if (key === "on" || key === "tp" || key === "ta" || key === "music") return choice(value);
  return true;
}

export const slotLines = (slot: Slot): string[] => [
  `slot.days=${slot.days}`,
  ...SLOT_KEYS.filter((key) => (key === "on" ? slot.on !== "1" : slot[key] !== "")).map((key) => `slot.${key}=${slot[key].normalize("NFC")}`),
];

export const slotValid = (slot: Slot): boolean =>
  /^[1-7]+$/.test(slot.days) && new Set(slot.days).size === slot.days.length && TIME.test(slot.from) && TIME.test(slot.to) &&
  textFits(slot.ps, 8) && textFits(slot.radiotext, 64) && textFits(slot.ptyn, 8) && longFits(slot.long_ps) && (slot.pty === "" || within(slot.pty, 0, 31));
