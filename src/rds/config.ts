// NEXUSWAVE-STUDIO - the settings of the RDS of a station: form, text form and strict validation.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
//
// The same rules and the same text form as core/rds_config.hpp of NEXUSWAVE-NODE-RDS; both are tested with
// tests/vectors/station.rds; the live inputs, free groups and timetable are those of docs/LIVE.md of NEXUSWAVE-AUDIO-DSP.
// Nothing here sends anything.

import { ALERT_DEFAULTS, alertProblems, alertWritten, MAX_EWS_MESSAGES, MAX_TMC_MESSAGES, type AlertKey } from "./alerts";
import { rdsCodes } from "./charset";
import {
  freeReadable, freeTypeAllowed, freeValue, INPUT_DEFAULTS, inputProblems, INPUT_CODES, MAX_FREE_GROUPS, MAX_ODA, MAX_SLOTS, odaReadable,
  odaValue, parseFree, parseOda, sequenceFreeType, slotLines, slotReadable, slotValid, newSlot, SLOT_KEYS,
  type FreeGroup, type Oda, type Slot, type SlotKey,
} from "./live";

/** Keys of the station, in the order they are written, with their default. */
export const DEFAULTS = {
  pi: "",
  ps: "",
  ps_mode: "static",
  scroll_text: "",
  scroll_step: "1",
  scroll_repeat: "2",
  radiotext: "",
  pty: "0",
  tp: "0",
  ta: "0",
  music: "1",
  stereo: "1",
  artificial_head: "0",
  compressed: "0",
  dynamic_pty: "0",
  af: "",
  clock: "0",
  clock_offset: "0",
  ptyn: "",
  ecc: "",
  lic: "",
  long_ps: "",
  rtplus_title: "",
  rtplus_artist: "",
  sequence: "",
  rt_ab: "",
  schedule: "0",
  ...INPUT_DEFAULTS,
  ...ALERT_DEFAULTS,
};

/** Keys of another network, without the "eon." prefix; "pi" starts it. */
export const NETWORK_DEFAULTS = { pi: "", ps: "", tp: "0", ta: "0", pty: "0", af: "", map: "" };

export type Key = keyof typeof DEFAULTS;
export type NetworkKey = keyof typeof NETWORK_DEFAULTS;
export type Network = Record<NetworkKey, string>;

/** One name of the list of names, with the complete transmissions it stays. */
export interface Frame {
  repeat: string;
  text: string;
}

export interface Form {
  fields: Record<Key, string>;
  frames: Frame[];
  networks: Network[];
  freeGroups: FreeGroup[];
  oda: Oda[];
  slots: Slot[];
  /** One line each, as written in `tmc_message` and `ews_message`. */
  tmcMessages: string[];
  ewsMessages: string[];
}

export const emptyForm = (): Form => ({ fields: { ...DEFAULTS }, frames: [], networks: [], freeGroups: [], oda: [], slots: [], tmcMessages: [], ewsMessages: [] });

export const MAX_FILE_BYTES = 8192;
export const MAX_NETWORKS = 8;
export const MAX_AF = 25;
export const MAX_MAPPED = 4;
export const MAX_LONG_PS_BYTES = 32;
export const MAX_SEQUENCE = 32;
export const MAX_FRAMES = 40;
// Written only when they hold something: a node with an older engine refuses a text that has them.
const OPTIONAL: ReadonlySet<string> = new Set(["ptyn", "ecc", "lic", "long_ps", "rtplus_title", "rtplus_artist", "sequence", "rt_ab"]);
// The same for the switches of the live inputs: written only when they are not as from the factory.
const WHEN_CHANGED: ReadonlySet<string> = new Set(["schedule", ...Object.keys(INPUT_DEFAULTS)]);
// Keys whose unreadable value is told with the code of the node instead of as a format error.
const JUDGED: ReadonlySet<string> = new Set(["pi", "ecc", "lic", "sequence", ...Object.keys(INPUT_CODES)]);
const HEX_BYTE = /^[0-9A-F]{2}$/;
const GROUP = /^\d{1,4}A$/;
const GROUP_TYPES: ReadonlySet<number> = new Set([0, 1, 2, 3, 10, 11, 14, 15]);
const HEADER = "nexuswave-rds=1";

const PI = /^[0-9A-F]{4}$/;
const FREQUENCY = /^\d{2,3}\.\d$/;
const NUMBER = /^-?\d{1,4}$/;

const within = (value: string, lowest: number, highest: number): boolean =>
  NUMBER.test(value) && Number(value) >= lowest && Number(value) <= highest;
const flag = (value: string): boolean => value === "0" || value === "1";
const wholeNumber = (value: string): boolean => /^-?\d{1,5}$/.test(value);
const list = (value: string): string[] => (value === "" ? [] : value.split(","));
const tenths = (frequency: string): number => Math.round(Number(frequency) * 10);

const sequenceReadable = (value: string): boolean =>
  list(value).length <= MAX_SEQUENCE + 1 && list(value).every((item) => GROUP.test(item) && Number(item.slice(0, -1)) <= 15);
const frequencyList = (value: string): boolean => list(value).length <= MAX_AF + 1 && list(value).every((item) => FREQUENCY.test(item));
const mappedList = (value: string): boolean =>
  list(value).length <= MAX_MAPPED + 1 &&
  list(value).every((item) => {
    const sides = item.split(">");
    return sides.length === 2 && sides.every((side) => FREQUENCY.test(side));
  });

// Whether a value can be read at all; its range is judged afterwards by validate.
const READABLE: Record<Key, (value: string) => boolean> = {
  pi: (v) => PI.test(v),
  ps: () => true,
  ps_mode: (v) => v === "static" || v === "scroll" || v === "frames",
  scroll_text: () => true,
  scroll_step: (v) => within(v, -999, 999),
  scroll_repeat: (v) => within(v, -999, 999),
  radiotext: () => true,
  pty: (v) => within(v, 0, 255),
  tp: flag,
  ta: flag,
  music: flag,
  stereo: flag,
  artificial_head: flag,
  compressed: flag,
  dynamic_pty: flag,
  af: frequencyList,
  clock: flag,
  clock_offset: (v) => within(v, -999, 999),
  ptyn: () => true,
  ecc: (v) => v === "" || HEX_BYTE.test(v),
  lic: (v) => v === "" || HEX_BYTE.test(v),
  long_ps: () => true,
  rtplus_title: () => true,
  rtplus_artist: () => true,
  sequence: sequenceReadable,
  rt_ab: (v) => v === "" || v === "change" || v === "keep",
  schedule: flag,
  uecp: flag,
  uecp_port: wholeNumber,
  uecp_allow: () => true,
  uecp_pi: flag,
  uecp_site: wholeNumber,
  uecp_encoder: wholeNumber,
  uecp_psn: wholeNumber,
  now_playing: flag,
  now_playing_port: wholeNumber,
  now_playing_allow: () => true,
  now_playing_format: () => true,
  now_playing_rtplus: flag,
  now_playing_hold: wholeNumber,
  tmc: flag,
  tmc_ltn: () => true,
  tmc_sid: wholeNumber,
  tmc_afi: flag,
  tmc_scope: () => true,
  tmc_gap: wholeNumber,
  tmc_repeat: wholeNumber,
  tmc_provider: () => true,
  ews: flag,
  ews_id: () => true,
  ews_max_min: wholeNumber,
};
const NETWORK_READABLE: Record<NetworkKey, (value: string) => boolean> = {
  pi: (v) => PI.test(v),
  ps: () => true,
  tp: flag,
  ta: flag,
  pty: (v) => within(v, 0, 255),
  af: frequencyList,
  map: mappedList,
};

export function serialize(form: Form): string {
  const lines = [HEADER];
  for (const key of Object.keys(DEFAULTS) as Key[]) {
    if (key in ALERT_DEFAULTS) {
      if (alertWritten(key as AlertKey, form.fields)) lines.push(`${key}=${form.fields[key].normalize("NFC")}`);
      continue;
    }
    // A PI that is not there is not written as an empty one, which could not be read back.
    if (WHEN_CHANGED.has(key) && form.fields[key] === DEFAULTS[key]) continue;
    if (!(OPTIONAL.has(key) || key === "pi") || form.fields[key] !== "") lines.push(`${key}=${form.fields[key].normalize("NFC")}`);
  }
  if (form.fields.ps_mode === "frames") for (const frame of form.frames) lines.push(`ps_frame=${frame.repeat}:${frame.text.normalize("NFC")}`);
  for (const group of form.freeGroups) lines.push(`free_group=${freeValue(group)}`);
  for (const application of form.oda) lines.push(`oda=${odaValue(application)}`);
  for (const slot of form.slots) lines.push(...slotLines(slot));
  // An empty line of the box is no message.
  if (form.fields.tmc === "1") for (const message of form.tmcMessages) if (message !== "") lines.push(`tmc_message=${message}`);
  if (form.fields.ews === "1") for (const message of form.ewsMessages) if (message !== "") lines.push(`ews_message=${message}`);
  for (const network of form.networks) {
    for (const key of Object.keys(NETWORK_DEFAULTS) as NetworkKey[]) lines.push(`eon.${key}=${network[key].normalize("NFC")}`);
  }
  return `${lines.join("\n")}\n`;
}

export type Parsed = { ok: true; form: Form } | { ok: false; line: number };

/** Reads the text form. An unknown or repeated key, or a value that cannot be read, refuses the whole text. */
export function parse(text: string): Parsed {
  if (new TextEncoder().encode(text).length > MAX_FILE_BYTES) return { ok: false, line: 0 };
  const form = emptyForm();
  const seen = new Set<string>();
  let seenInNetwork = new Set<string>();
  let seenInSlot = new Set<string>();
  let header = false;
  for (const [index, raw] of text.split("\n").entries()) {
    const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
    const refused: Parsed = { ok: false, line: index + 1 };
    if (line === "") continue;
    if (!header) {
      if (line !== HEADER) return refused;
      header = true;
      continue;
    }
    const equals = line.indexOf("=");
    if (equals < 0) return refused;
    const key = line.slice(0, equals);
    const value = line.slice(equals + 1);
    if (key === "tmc_message" || key === "ews_message") {
      const list = key === "tmc_message" ? form.tmcMessages : form.ewsMessages;
      if (value === "" || list.length >= (key === "tmc_message" ? MAX_TMC_MESSAGES : MAX_EWS_MESSAGES)) return refused;
      list.push(value);
    } else if (key === "ews_alarm") {
      // A file never carries an alarm: it is started by a person, on a node.
      if (value !== "off") return refused;
    } else if (key === "ps_frame") {
      // The only key, with those of the other networks, that is repeated.
      const found = /^(\d{1,3}):(.*)$/.exec(value);
      if (found === null || form.frames.length >= MAX_FRAMES) return refused;
      form.frames.push({ repeat: found[1], text: found[2] });
    } else if (key === "free_group") {
      const group = parseFree(value);
      if (group === null || form.freeGroups.length >= MAX_FREE_GROUPS) return refused;
      form.freeGroups.push(group);
    } else if (key === "oda") {
      const application = parseOda(value);
      if (application === null || form.oda.length >= MAX_ODA) return refused;
      form.oda.push(application);
    } else if (key === "slot.days") {
      // Starts an entry of the timetable; the "slot." keys after it belong to it.
      if (form.slots.length >= MAX_SLOTS) return refused;
      form.slots.push({ ...newSlot(), days: value });
      seenInSlot = new Set();
    } else if (key.startsWith("slot.")) {
      const name = key.slice(5) as SlotKey;
      const slot = form.slots.at(-1);
      if (slot === undefined || seenInSlot.has(name) || !SLOT_KEYS.includes(name) || !slotReadable(name, value)) return refused;
      seenInSlot.add(name);
      slot[name] = value;
    } else if (key === "eon.pi") {
      if (form.networks.length >= MAX_NETWORKS || !PI.test(value)) return refused;
      form.networks.push({ ...NETWORK_DEFAULTS, pi: value });
      seenInNetwork = new Set();
    } else if (key.startsWith("eon.")) {
      const name = key.slice(4) as NetworkKey;
      const network = form.networks.at(-1);
      if (network === undefined || seenInNetwork.has(name) || !Object.hasOwn(NETWORK_DEFAULTS, name) || !NETWORK_READABLE[name](value)) {
        return refused;
      }
      seenInNetwork.add(name);
      network[name] = value;
    } else {
      const name = key as Key;
      if (seen.has(name) || !Object.hasOwn(DEFAULTS, name) || !READABLE[name](value)) return refused;
      seen.add(name);
      form.fields[name] = value;
    }
  }
  // What belongs to a feature that is off is not kept: it would not be written back.
  for (const key of Object.keys(ALERT_DEFAULTS) as AlertKey[]) {
    const feature = key.startsWith("tmc") ? "tmc" : "ews";
    if (form.fields[feature] !== "1") form.fields[key] = ALERT_DEFAULTS[key];
  }
  if (form.fields.tmc !== "1") form.tmcMessages = [];
  if (form.fields.ews !== "1") form.ewsMessages = [];
  return header ? { ok: true, form } : { ok: false, line: 1 };
}

export interface Problem {
  /** The same codes as the node, plus "format" for a value that cannot be read. */
  code: string;
  /** For "format": the key that cannot be read. */
  key?: string;
}

const fits = (text: string, maximum: number): boolean => {
  const codes = rdsCodes(text.normalize("NFC"));
  return codes !== null && codes.length <= maximum;
};
const piValid = (pi: string): boolean => PI.test(pi) && pi[0] !== "0";
const inBand = (frequency: string): boolean => tenths(frequency) >= 876 && tenths(frequency) <= 1079;
const afValid = (value: string): boolean => {
  const items = list(value);
  return items.length <= MAX_AF && items.every(inBand) && new Set(items.map(tenths)).size === items.length;
};

// UTF-8 of at most 32 bytes without control characters.
const longNameValid = (text: string): boolean => {
  const name = text.normalize("NFC");
  return new TextEncoder().encode(name).length <= MAX_LONG_PS_BYTES && ![...name].some((c) => c < " " || c === "\u007f");
};
const coded = (text: string): string | null => {
  const codes = rdsCodes(text.normalize("NFC"));
  return codes === null ? null : String.fromCharCode(...codes);
};
/** A RadioText Plus tag names a part of the RadioText. */
const tagValid = (tag: string, radiotext: string): boolean => {
  if (tag === "") return true;
  const part = coded(tag);
  const whole = coded(radiotext);
  return part !== null && whole !== null && part.length <= 64 && whole.includes(part);
};

/** Everything that stops the settings from being sent; empty means they can be. */
export function validate(form: Form): Problem[] {
  const problems: Problem[] = [];
  const add = (code: string, key?: string): void => {
    if (!problems.some((found) => found.code === code && found.key === key)) problems.push({ code, key });
  };
  const f = form.fields;
  // A missing PI is told as an invalid one, not as a format error.
  for (const key of Object.keys(DEFAULTS) as Key[]) if (!JUDGED.has(key) && !READABLE[key](f[key])) add("format", key);
  for (const network of form.networks) {
    for (const key of Object.keys(NETWORK_DEFAULTS) as NetworkKey[]) {
      if (key !== "pi" && !NETWORK_READABLE[key](network[key])) add("format", `eon.${key}`);
    }
  }
  if (problems.length > 0) return problems;

  for (const code of inputProblems(f)) add(code);
  for (const code of alertProblems(f, form.tmcMessages.filter((line) => line !== ""), form.ewsMessages.filter((line) => line !== ""))) add(code);
  if (form.freeGroups.length > MAX_FREE_GROUPS || !form.freeGroups.every((group) => freeReadable(group) && freeTypeAllowed(f, group.type))) add("free_group_invalid");
  if (form.oda.length > MAX_ODA || !form.oda.every((application) => odaReadable(application) && application.aid !== "0000" && freeTypeAllowed(f, application.type))) add("oda_invalid");
  if (form.slots.length > MAX_SLOTS || !form.slots.every(slotValid)) add("slot_invalid");
  // The node does not read a text of more than this.
  if (new TextEncoder().encode(serialize(form)).length > MAX_FILE_BYTES) add("file_too_long");

  if (!piValid(f.pi)) add("pi_invalid");
  if (!fits(f.ps, 8)) add("ps_invalid");
  if (!fits(f.scroll_text, 64) || (f.ps_mode === "scroll" && f.scroll_text === "")) add("scroll_text_invalid");
  if (f.ps_mode === "frames" && (form.frames.length === 0 || form.frames.length > MAX_FRAMES || !form.frames.every((frame) => within(frame.repeat, 2, 99) && fits(frame.text, 8)))) {
    add("ps_frame_invalid");
  }
  if (!within(f.scroll_step, 1, 8)) add("scroll_step_invalid");
  if (!within(f.scroll_repeat, 2, 16)) add("scroll_repeat_invalid");
  if (!fits(f.radiotext, 64)) add("radiotext_invalid");
  if (!within(f.pty, 0, 31)) add("pty_invalid");
  if (!afValid(f.af)) add("af_invalid");
  if (!within(f.clock_offset, -24, 28)) add("clock_offset_invalid");
  if (form.networks.length > MAX_NETWORKS) add("eon_too_many");
  if (!fits(f.ptyn, 8)) add("ptyn_invalid");
  if (!READABLE.ecc(f.ecc)) add("ecc_invalid");
  if (!READABLE.lic(f.lic) || (f.lic !== "" && parseInt(f.lic, 16) > 127)) add("lic_invalid");
  if (!longNameValid(f.long_ps)) add("long_ps_invalid");
  if (!tagValid(f.rtplus_title, f.radiotext)) add("rtplus_title_invalid");
  if (!tagValid(f.rtplus_artist, f.radiotext)) add("rtplus_artist_invalid");
  // Two tags travel together: the artist has to fit in the shorter place.
  if (f.rtplus_title !== "" && (coded(f.rtplus_artist)?.length ?? 0) > 32) add("rtplus_artist_invalid");
  if (f.sequence !== "") {
    const items = list(f.sequence);
    const known = sequenceReadable(f.sequence) && items.length <= MAX_SEQUENCE &&
      items.every((item) => GROUP_TYPES.has(Number(item.slice(0, -1))) || sequenceFreeType(form.freeGroups, Number(item.slice(0, -1))));
    if (!known) add("sequence_invalid");
    // The name, the traffic flags and the frequencies travel in 0A: it keeps at least two groups in five.
    if (sequenceReadable(f.sequence) && items.filter((item) => Number(item.slice(0, -1)) === 0).length * 5 < items.length * 2) add("sequence_needs_0a");
  }
  const seen = new Set<string>();
  for (const other of form.networks) {
    if (!piValid(other.pi) || other.pi === f.pi || seen.has(other.pi)) add("eon_pi_invalid");
    seen.add(other.pi);
    if (!fits(other.ps, 8)) add("eon_ps_invalid");
    if (!within(other.pty, 0, 31)) add("eon_pty_invalid");
    if (other.ta === "1" && other.tp !== "1") add("eon_ta_without_tp");
    if (!afValid(other.af)) add("eon_af_invalid");
    if (list(other.map).length > MAX_MAPPED || !list(other.map).every((pair) => pair.split(">").every(inBand))) add("eon_map_invalid");
  }
  // TA without TP says "I carry information about a station with traffic announcements": there must be one.
  if (f.ta === "1" && f.tp !== "1" && !form.networks.some((other) => other.tp === "1")) add("ta_without_tp");
  return problems;
}

/** The eight character names a receiver is sent, in order: one for a static name, the windows of a scrolling one. */
export function psFrames(form: Form): string[] {
  if (form.fields.ps_mode === "frames" && form.frames.length > 0) return form.frames.map((frame) => [...frame.text.normalize("NFC")].slice(0, 8).join("").padEnd(8, " "));
  const scroll = form.fields.ps_mode === "scroll";
  const text = [...(scroll ? form.fields.scroll_text : form.fields.ps).normalize("NFC")];
  if (text.length <= 8 || !scroll) return [text.slice(0, 8).join("").padEnd(8, " ")];
  const last = text.length - 8;
  const step = Math.max(1, Number(form.fields.scroll_step) || 1);
  const frames: string[] = [];
  for (let at = 0; at < last; at += step) frames.push(text.slice(at, at + 8).join(""));
  frames.push(text.slice(last, last + 8).join(""));
  return frames;
}

/** The group types that carry what the settings hold, besides 0A; clock time (4A) goes apart from the sequence. */
export function contentGroups(form: Form): string[] {
  const f = form.fields;
  const plus = f.rtplus_title !== "" || f.rtplus_artist !== "";
  const wanted: [string, boolean][] = [
    ["1A", f.ecc !== "" || f.lic !== ""],
    ["2A", f.radiotext !== ""],
    ["3A", plus || form.oda.length > 0],
    ["10A", f.ptyn !== ""],
    ["11A", plus],
    ["14A", form.networks.length > 0],
    ["15A", f.long_ps !== ""],
  ];
  const groups = wanted.filter(([, used]) => used).map(([group]) => group);
  return [...new Set([...groups, ...form.freeGroups.map((group) => group.type)])];
}

/** With a sequence of its own, what it leaves out is not sent. */
export function missingFromSequence(form: Form): string[] {
  if (form.fields.sequence === "") return [];
  // A version B group cannot be listed, so a sequence leaves it out.
  const sent = new Set(list(form.fields.sequence).map((item) => `${Number(item.slice(0, -1))}A`));
  return contentGroups(form).filter((group) => !sent.has(group));
}

export interface TextPart {
  text: string;
  tag: "title" | "artist" | null;
}

/** The RadioText cut into what RadioText Plus names as title and as artist, and the rest. */
export function radiotextParts(form: Form): TextPart[] {
  const whole = form.fields.radiotext.normalize("NFC");
  const marks = (["title", "artist"] as const)
    .map((tag) => {
      const part = form.fields[`rtplus_${tag}`].normalize("NFC");
      return { tag, at: part === "" ? -1 : whole.indexOf(part), length: part.length };
    })
    .filter((mark) => mark.at >= 0)
    .sort((a, b) => a.at - b.at);
  const parts: TextPart[] = [];
  let done = 0;
  for (const mark of marks) {
    if (mark.at < done) continue;
    if (mark.at > done) parts.push({ text: whole.slice(done, mark.at), tag: null });
    done = mark.at + mark.length;
    parts.push({ text: whole.slice(mark.at, done), tag: mark.tag });
  }
  if (done < whole.length) parts.push({ text: whole.slice(done), tag: null });
  return parts;
}
