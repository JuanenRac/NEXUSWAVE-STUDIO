// NEXUSWAVE-STUDIO - the traffic message (TMC) and emergency warning (EWS) keys of the RDS settings, with the ranges of
// docs/TMC_EWS.md of NEXUSWAVE-AUDIO-DSP. Both are off from the factory, and nothing of them has been checked against a
// receiver. An alarm is never part of the form or of a file: it is added to what is sent, after a confirmation.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

export const ALERT_DEFAULTS = {
  tmc: "0",
  tmc_ltn: "",
  tmc_sid: "0",
  tmc_afi: "0",
  tmc_scope: "N",
  tmc_gap: "5",
  tmc_repeat: "2",
  tmc_provider: "",
  ews: "0",
  ews_id: "",
  ews_max_min: "30",
};

export type AlertKey = keyof typeof ALERT_DEFAULTS;
export const MAX_TMC_MESSAGES = 16;
export const MAX_EWS_MESSAGES = 8;
export const TMC_GAPS = ["3", "5", "8", "11"] as const;
export type AlarmState = "test" | "alarm";

const FIELD_BITS = [3, 3, 5, 5, 5, 8, 8, 8, 8, 11, 16, 16, -1, 16, 0, -1];
const whole = (text: string, lowest: number, highest: number): boolean => /^\d{1,5}$/.test(text) && Number(text) >= lowest && Number(text) <= highest;

/** "LOCATION:EVENT:+EXTENT:DURATION:DIVERSION" and then ":LABEL=VALUE", with at most four groups of optional fields. */
export function tmcMessageValid(text: string): boolean {
  const [location = "", event = "", extent = "", duration = "", diversion = "", ...fields] = text.split(":");
  if (!whole(location, 1, 65535) || !whole(event, 1, 2047) || !/^[+-][0-7]$/.test(extent) || !whole(duration, 0, 7) || !/^[01]$/.test(diversion)) return false;
  if (fields.length === 0) return true;
  let bits = (Number(duration) > 0 ? 7 : 0) + (diversion === "1" ? 7 : 0);
  for (const field of fields) {
    const [label = "", value = "", ...rest] = field.split("=");
    if (rest.length > 0 || !whole(label, 0, 15) || FIELD_BITS[Number(label)] < 0 || !whole(value, 0, 2 ** FIELD_BITS[Number(label)] - 1)) return false;
    bits += 4 + FIELD_BITS[Number(label)];
  }
  return bits <= 4 * 28;
}

export const ewsMessageValid = (text: string): boolean => /^[01][0-9A-F]:[0-9A-F]{4}:[0-9A-F]{4}$/.test(text) && parseInt(text.slice(0, 2), 16) <= 31;

/** A key is written only while its feature is on: a node with an older engine refuses a text that has any of them. */
export function alertWritten(key: AlertKey, fields: Record<AlertKey, string>): boolean {
  const feature = key.startsWith("tmc") ? "tmc" : "ews";
  return fields[feature] === "1" && (key === feature || fields[key] !== ALERT_DEFAULTS[key]);
}

export function alertProblems(fields: Record<AlertKey, string>, tmcMessages: string[], ewsMessages: string[]): string[] {
  const found: string[] = [];
  if (fields.tmc === "1") {
    const scope = fields.tmc_scope;
    if (!whole(fields.tmc_ltn, 1, 63) || !whole(fields.tmc_sid, 0, 63) || !(TMC_GAPS as readonly string[]).includes(fields.tmc_gap) ||
      !whole(fields.tmc_repeat, 1, 3) || !/^[INRU]{1,4}$/.test(scope) || new Set(scope).size !== scope.length || [...fields.tmc_provider].length > 8) {
      found.push("tmc_invalid");
    }
    if (tmcMessages.length > MAX_TMC_MESSAGES || !tmcMessages.every(tmcMessageValid)) found.push("tmc_message_invalid");
  }
  if (fields.ews === "1") {
    if (!/^([0-9A-F]{3})?$/.test(fields.ews_id) || !whole(fields.ews_max_min, 0, 1440) || ewsMessages.length > MAX_EWS_MESSAGES || !ewsMessages.every(ewsMessageValid)) {
      found.push("ews_invalid");
    }
  }
  return found;
}

/** The settings of the form with an alarm or a test added. */
export const withAlarm = (settings: string, state: AlarmState): string => `${settings}ews_alarm=${state}\n`;
