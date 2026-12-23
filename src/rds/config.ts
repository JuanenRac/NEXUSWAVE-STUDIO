// NEXUSWAVE-STUDIO - the settings of the RDS of a station: form, text form and strict validation.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
//
// The same rules and the same text form as core/rds_config.hpp of NEXUSWAVE-NODE-RDS; both are tested with
// tests/vectors/station.rds. Nothing here sends anything.

import { rdsCodes } from "./charset";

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
};

/** Keys of another network, without the "eon." prefix; "pi" starts it. */
export const NETWORK_DEFAULTS = { pi: "", ps: "", tp: "0", ta: "0", pty: "0", af: "", map: "" };

export type Key = keyof typeof DEFAULTS;
export type NetworkKey = keyof typeof NETWORK_DEFAULTS;
export type Network = Record<NetworkKey, string>;

export interface Form {
  fields: Record<Key, string>;
  networks: Network[];
}

export const emptyForm = (): Form => ({ fields: { ...DEFAULTS }, networks: [] });

export const MAX_FILE_BYTES = 8192;
export const MAX_NETWORKS = 8;
export const MAX_AF = 25;
export const MAX_MAPPED = 4;
const HEADER = "nexuswave-rds=1";

const PI = /^[0-9A-F]{4}$/;
const FREQUENCY = /^\d{2,3}\.\d$/;
const NUMBER = /^-?\d{1,4}$/;

const within = (value: string, lowest: number, highest: number): boolean =>
  NUMBER.test(value) && Number(value) >= lowest && Number(value) <= highest;
const flag = (value: string): boolean => value === "0" || value === "1";
const list = (value: string): string[] => (value === "" ? [] : value.split(","));
const tenths = (frequency: string): number => Math.round(Number(frequency) * 10);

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
  ps_mode: (v) => v === "static" || v === "scroll",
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
  for (const key of Object.keys(DEFAULTS) as Key[]) lines.push(`${key}=${form.fields[key].normalize("NFC")}`);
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
    if (key === "eon.pi") {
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

/** Everything that stops the settings from being sent; empty means they can be. */
export function validate(form: Form): Problem[] {
  const problems: Problem[] = [];
  const add = (code: string, key?: string): void => {
    if (!problems.some((found) => found.code === code && found.key === key)) problems.push({ code, key });
  };
  const f = form.fields;
  // A missing PI is told as an invalid one, not as a format error.
  for (const key of Object.keys(DEFAULTS) as Key[]) if (key !== "pi" && !READABLE[key](f[key])) add("format", key);
  for (const network of form.networks) {
    for (const key of Object.keys(NETWORK_DEFAULTS) as NetworkKey[]) {
      if (key !== "pi" && !NETWORK_READABLE[key](network[key])) add("format", `eon.${key}`);
    }
  }
  if (problems.length > 0) return problems;

  if (!piValid(f.pi)) add("pi_invalid");
  if (!fits(f.ps, 8)) add("ps_invalid");
  if (!fits(f.scroll_text, 64) || (f.ps_mode === "scroll" && f.scroll_text === "")) add("scroll_text_invalid");
  if (!within(f.scroll_step, 1, 8)) add("scroll_step_invalid");
  if (!within(f.scroll_repeat, 2, 16)) add("scroll_repeat_invalid");
  if (!fits(f.radiotext, 64)) add("radiotext_invalid");
  if (!within(f.pty, 0, 31)) add("pty_invalid");
  if (!afValid(f.af)) add("af_invalid");
  if (!within(f.clock_offset, -24, 28)) add("clock_offset_invalid");
  if (form.networks.length > MAX_NETWORKS) add("eon_too_many");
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
