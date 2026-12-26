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
import { readingOf } from "./alarmFormat";
import { AlarmHistory } from "./AlarmHistory";
import { AlarmLanguage } from "./AlarmLanguage";
import { Tile } from "./Tile";
import { Donut } from "../visual/Donut";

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
  const shown = alarms.active.map((alarm) => {
    const { title, action } = alarmText(alarm.code, language, alarm);
    const { reading } = readingOf(alarm.message);
    const detail = [
      action,
      reading === "" ? "" : texts.alarmReading.replace("{value}", () => reading),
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
      <AlarmLanguage token={session === null ? null : session.token} editor={session !== null && (session.role === "admin" || session.role === "technician")} language={language} />
      {state === "ready" ? null : <LoadNotice state={state} text={texts[STATE_TEXT[state]]} />}
      {failed ? <p role="alert">{texts.acknowledgeFailed}</p> : null}
      {state !== "ready" || alarms.active.length === 0 ? null : (
        <Donut label={texts.alarms} parts={([["critical", "error", texts.severityCritical], ["warning", "warn", texts.severityWarning], ["info", "ok", texts.severityInfo]] as const)
          .map(([severity, tone, label]) => ({ key: severity, tone, label, value: alarms.active.filter((alarm) => alarm.severity === severity).length }))} />
      )}
      {state !== "ready" ? null : (
        <div className="nx-tiles nx-tiles-big">
          {([["critical", "critical", texts.severityCritical], ["warning", "warn", texts.severityWarning], ["info", "info", texts.severityInfo]] as const).map(([severity, icon, label]) => {
            const count = alarms.active.filter((alarm) => alarm.severity === severity).length;
            return <Tile key={severity} icon={icon} label={label} value={String(count)} level={count === 0 ? "ok" : "warn"} />;
          })}
        </div>
      )}
      {state !== "ready" && shown.length === 0 ? null : (
        <AlarmList
          alarms={shown}
          texts={{ ...texts, acknowledged: texts.alarmAcknowledged }}
          action={operator === null ? undefined : (alarm) => (
            <button type="button" onClick={() => acknowledge(alarm.source, operator.token)}>{texts.acknowledge}</button>
          )}
        />
      )}
      {alarms.history.length === 0 ? null : <AlarmHistory history={alarms.history} language={language} texts={texts} />}
    </Panel>
  );
}
