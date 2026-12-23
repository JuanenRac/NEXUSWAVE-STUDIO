// NEXUSWAVE-STUDIO - active alarms and their history.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import { alarmText } from "../alarms/catalogue";
import type { Session } from "../api/accounts";
import { acknowledgeAlarm, type Alarm, type Alarms as AlarmsData } from "../api/alarms";
import type { Language, Texts } from "../locales/index";
import { STATE_TEXT, type LoadState } from "../loadState";

const SEVERITY_TEXT = { info: "severityInfo", warning: "severityWarning", critical: "severityCritical" } as const;
const KIND_TEXT = { raised: "alarmRaised", acknowledged: "alarmAcknowledged", cleared: "alarmCleared" } as const;
export const HISTORY_SHOWN = 20;

interface Props {
  alarms: AlarmsData;
  state: LoadState;
  session: Session | null;
  language: Language;
  texts: Texts;
}

export function Alarms({ alarms, state, session, language, texts }: Props) {
  const [failed, setFailed] = useState(false);
  // An observer reads; the server refuses its acknowledgement, so the button is not offered.
  const operator = session !== null && session.role !== "observer" ? session : null;
  const time = (ms: number): string => new Date(ms).toLocaleString(language);
  const acknowledge = (alarm: Alarm, token: string) => {
    setFailed(false);
    // The next refresh shows the result.
    void acknowledgeAlarm(alarm, token).catch(() => setFailed(true));
  };
  return (
    <section className="nx-panel" aria-busy={state === "loading"}>
      <h2 className="nx-title">{texts.alarms}</h2>
      {state === "ready" ? (alarms.active.length === 0 ? <p>{texts.noAlarms}</p> : null) : <p role={state === "loading" ? "status" : "alert"} data-state={state}>{texts[STATE_TEXT[state]]}</p>}
      {failed ? <p role="alert">{texts.acknowledgeFailed}</p> : null}
      <ul className="nx-alarms">
        {alarms.active.map((alarm) => {
          const { title, action } = alarmText(alarm.code, language);
          return (
            <li key={`${alarm.node_id} ${alarm.code}`} data-severity={alarm.severity}>
              <strong>{texts[SEVERITY_TEXT[alarm.severity]]}: {title}</strong> ({alarm.node_id}, {time(alarm.since_ms)})
              {action === "" ? null : <div>{action}</div>}
              {alarm.acknowledged ? <span>{texts.alarmAcknowledged}</span> : operator === null ? null : (
                <button type="button" onClick={() => acknowledge(alarm, operator.token)}>{texts.acknowledge}</button>
              )}
            </li>
          );
        })}
      </ul>
      {alarms.history.length === 0 ? null : (
        <details>
          <summary>{texts.alarmHistory}</summary>
          <ul>
            {alarms.history.slice(0, HISTORY_SHOWN).map((entry, index) => (
              <li key={index}>
                {time(entry.at_ms)} - {entry.node_id} - {alarmText(entry.code, language).title} - {texts[KIND_TEXT[entry.kind]]}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
