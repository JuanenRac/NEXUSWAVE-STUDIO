// NEXUSWAVE-UI - active alarms: their order and how a severity is written.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

export type AlarmSeverity = "info" | "warning" | "critical";
export interface Alarm {
  nodeId: string;
  code: string;
  severity: AlarmSeverity;
  acknowledged: boolean;
  message?: string;
  /** What to do about it. */
  detail?: string;
  /** When it began, already written for the reader. */
  since?: string;
}

/** The texts the list of alarms needs; the texts of the package have them, and so may those of a program. */
export interface AlarmTexts {
  alarms: string;
  noAlarms: string;
  severityInfo: string;
  severityWarning: string;
  severityCritical: string;
  acknowledged: string;
}

const RANK: Record<AlarmSeverity, number> = { info: 0, warning: 1, critical: 2 };
const SYMBOL: Record<AlarmSeverity, string> = { info: "\u2139", warning: "\u25b2", critical: "\u2716" };
const TEXT = { info: "severityInfo", warning: "severityWarning", critical: "severityCritical" } as const;

export function severitySymbol(severity: AlarmSeverity): string {
  return SYMBOL[severity];
}

export function severityText(severity: AlarmSeverity, texts: AlarmTexts): string {
  return texts[TEXT[severity]];
}

/** "symbol text", so that a severity is never only a colour. */
export function severityLabel(severity: AlarmSeverity, texts: AlarmTexts): string {
  return `${severitySymbol(severity)} ${severityText(severity, texts)}`;
}

/** A new list: not acknowledged first, then the most severe, then by node and code. */
export function sortAlarms<T extends Alarm>(alarms: readonly T[]): T[] {
  return [...alarms].sort(
    (a, b) =>
      Number(a.acknowledged) - Number(b.acknowledged) ||
      RANK[b.severity] - RANK[a.severity] ||
      a.nodeId.localeCompare(b.nodeId) ||
      a.code.localeCompare(b.code),
  );
}
