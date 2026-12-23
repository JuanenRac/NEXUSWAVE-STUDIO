// NEXUSWAVE-UI - list of the active alarms.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { ReactNode } from "react";
import { severitySymbol, severityText, sortAlarms, type Alarm, type AlarmTexts } from "../alarms";

export function AlarmList<T extends Alarm>({ alarms, texts, action }: {
  alarms: readonly T[];
  texts: AlarmTexts;
  /** What the program offers for an alarm not yet acknowledged, for example a button. */
  action?: (alarm: T) => ReactNode;
}) {
  if (alarms.length === 0) return <p className="nx-alarms-empty">{texts.noAlarms}</p>;
  return (
    <ul className="nx-alarms" aria-label={texts.alarms}>
      {sortAlarms(alarms).map((alarm) => (
        <li
          key={`${alarm.nodeId}/${alarm.code}`}
          className={`nx-alarm nx-alarm-${alarm.severity}${alarm.acknowledged ? " nx-alarm-acknowledged" : ""}`}
        >
          <span aria-hidden="true">{severitySymbol(alarm.severity)} </span>
          <strong>{severityText(alarm.severity, texts)}: {alarm.message ?? alarm.code}</strong>{" "}
          <span>({alarm.nodeId}{alarm.since === undefined ? "" : `, ${alarm.since}`})</span>
          {alarm.detail ? <div>{alarm.detail}</div> : null}
          {alarm.acknowledged ? <em> {texts.acknowledged}</em> : action?.(alarm)}
        </li>
      ))}
    </ul>
  );
}
