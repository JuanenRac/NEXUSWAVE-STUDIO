// NEXUSWAVE-STUDIO - active alarms and their history.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import { alarmText } from "../alarms/catalogue";
import type { Session } from "../api/accounts";
import { acknowledgeAlarm, type Alarm, type Alarms as AlarmsData } from "../api/alarms";
import { PanelHelp } from "../help/PanelHelp";
import type { Language, Texts } from "../locales/index";
import { STATE_TEXT, type LoadState } from "../loadState";
import { AlarmList } from "../ui/components/AlarmList";
import { LoadNotice } from "../ui/components/LoadNotice";
import { Panel } from "../ui/components/Panel";
import { duration, lastedMs, readingOf } from "./alarmFormat";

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
  const by = (name: string): string => texts.alarmBy.replace("{name}", () => name);
  const lasted = (index: number): string => {
    const ms = lastedMs(alarms.history, index);
    return ms === null ? "" : ` - ${texts.alarmLasted.replace("{time}", () => duration(ms))}`;
  };
  const shown = alarms.active.map((alarm) => {
    const { title, action } = alarmText(alarm.code, language);
    const { reading, simulated } = readingOf(alarm.message);
    const detail = [
      action,
      reading === "" ? "" : texts.alarmReading.replace("{value}", () => reading),
      simulated ? texts.simulatedData : "",
      alarm.acknowledged && alarm.acknowledged_by ? by(alarm.acknowledged_by) : "",
    ].filter((part) => part !== "").join(" \u00b7 ");
    return {
      nodeId: alarm.node_id,
      code: alarm.code,
      severity: alarm.severity,
      acknowledged: alarm.acknowledged,
      message: title,
      detail,
      since: time(alarm.since_ms),
      source: alarm,
    };
  });
  return (
    <Panel id="alarms" title={texts.alarms} busy={state === "loading"}>
      <PanelHelp topic="alarms" language={language} />
      {state === "ready" ? null : <LoadNotice state={state} text={texts[STATE_TEXT[state]]} />}
      {failed ? <p role="alert">{texts.acknowledgeFailed}</p> : null}
      {state !== "ready" && shown.length === 0 ? null : (
        <AlarmList
          alarms={shown}
          texts={{ ...texts, acknowledged: texts.alarmAcknowledged }}
          action={operator === null ? undefined : (alarm) => (
            <button type="button" onClick={() => acknowledge(alarm.source, operator.token)}>{texts.acknowledge}</button>
          )}
        />
      )}
      {alarms.history.length === 0 ? null : (
        <details>
          <summary>{texts.alarmHistory}</summary>
          <ul>
            {alarms.history.slice(0, HISTORY_SHOWN).map((entry, index) => (
              <li key={index}>
                {time(entry.at_ms)} - {entry.node_id} - {alarmText(entry.code, language).title} - {texts[KIND_TEXT[entry.kind]]}
                {entry.actor === undefined ? "" : ` ${by(entry.actor)}`}
                {lasted(index)}
              </li>
            ))}
          </ul>
        </details>
      )}
    </Panel>
  );
}
