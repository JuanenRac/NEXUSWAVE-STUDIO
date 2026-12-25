// NEXUSWAVE-STUDIO - which text names each answer, refusal and hold of a transmitter node.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError } from "../api/client";
import type { CommandStatus } from "../api/commands";
import type { HistoryData } from "../api/history";
import { HOLDS, type Hold, type Limited, type PowerStatus } from "../api/power";
import type { TransmitterKey } from "./transmitterText";

export const ORDER_STATUS: Record<CommandStatus, TransmitterKey> = {
  sent: "stSent", acknowledged: "stAck", done: "stDone", rejected: "stRejected", failed: "stFailed", timed_out: "stTimeout",
};
export const HOLD_TEXT: Record<Hold, TransmitterKey> = { fault: "holdFault", interlock: "holdInterlock", mute: "holdMute" };

/** The reasons a node or the server gives for an order; `not_finished` is told like no answer. */
const REASONS: Record<string, TransmitterKey> = {
  power_control_off: "power_control_off", no_node_maximum: "no_node_maximum", no_transmitter_adapter: "no_transmitter_adapter",
  fault: "holdFault", interlock_open: "interlock_open", muted: "holdMute", invalid_power: "invalid_power",
  limited_to_node_maximum: "limited_to_node_maximum", simulated: "simulated", no_answer: "no_answer", not_finished: "no_answer",
};

/** The reason in words; one the console does not know is shown as it came. */
export const reasonText = (reason: string, t: (key: TransmitterKey) => string): string =>
  Object.hasOwn(REASONS, reason) ? t(REASONS[reason]!) : reason;

export const orderText = (status: CommandStatus | null, reason: string | undefined, t: (key: TransmitterKey) => string): string =>
  [status === null ? "-" : t(ORDER_STATUS[status]), ...(reason === undefined ? [] : [reasonText(reason, t)])].join(": ");

export const isHold = (reason: unknown): reason is Hold => (HOLDS as readonly unknown[]).includes(reason);

/** What holds the power now: what the server says of its timetable, else what the node reported while that is fresh. */
export function holdNow(status: PowerStatus): Hold | null {
  if (isHold(status.reason)) return status.reason;
  const node = status.node;
  if (!node || node.stale) return null;
  return node.fault ? "fault" : node.interlock_open ? "interlock" : node.muted ? "mute" : null;
}

/** The warning of a power limited to the maximum of the node. */
export const limitedText = (limited: Limited, t: (key: TransmitterKey) => string): string =>
  `${t("limited_to_node_maximum")}: ${limited.requested_w} W \u2192 ${limited.max_w} W`;

/** Why the server did not take a setpoint sent by hand. */
export function powerFailure(failure: unknown, t: (key: TransmitterKey) => string): string {
  if (!(failure instanceof ApiError)) return t("errOther");
  if (failure.code === "no_broker") return t("errNoBroker");
  if (failure.code === "busy") return t("errBusy");
  if (failure.code === "timetable") return t("byTimetable");
  if (isHold(failure.code)) return `${t("held")}: ${t(HOLD_TEXT[failure.code])}`;
  if (failure.status === 404) return t("oldServer");
  return failure.status === 401 || failure.status === 403 ? t("errDenied") : t("errOther");
}

/** Figures of the transmitter the report of the server does not carry, from the last points of the history. */
export const OTHER_METRICS = [
  "reflected_power_w", "swr", "pa_temperature_c", "exhaust_temperature_c", "supply_voltage_v", "drain_current_a", "consumption_w",
] as const;

export function latestFigures(data: HistoryData | null): Partial<Record<string, number>> {
  const found: Partial<Record<string, number>> = {};
  for (const series of data?.series ?? []) {
    const point = series.points.at(-1);
    if (series.kind === "transmitter" && point !== undefined) found[series.metric] = Math.round(point.mean * 10) / 10;
  }
  return found;
}
