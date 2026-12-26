// NEXUSWAVE-STUDIO - the history of the alarms: filtered by node and severity, shown in parts and downloaded as CSV.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import { alarmText } from "../alarms/catalogue";
import { SEVERITIES, type HistoryEntry, type Severity } from "../api/alarms";
import type { Language, Texts } from "../locales/index";
import { duration, filterHistory, historyCsv, lastedMs } from "./alarmFormat";
import { CONSOLE_TEXTS } from "./consoleText";
import { saveFile } from "./saveFile";

const KIND_TEXT = { raised: "alarmRaised", acknowledged: "alarmAcknowledged", cleared: "alarmCleared" } as const;
const SEVERITY_TEXT = { info: "severityInfo", warning: "severityWarning", critical: "severityCritical" } as const;
export const HISTORY_SHOWN = 20;

export function AlarmHistory({ history, language, texts }: { history: readonly HistoryEntry[]; language: Language; texts: Texts }) {
  const t = CONSOLE_TEXTS[language];
  const [node, setNode] = useState("");
  const [severity, setSeverity] = useState<Severity | "">("");
  const [shown, setShown] = useState(HISTORY_SHOWN);
  const nodes = [...new Set(history.map((entry) => entry.node_id))].sort();
  // A node that has left the history is no longer filtered by.
  const chosen = nodes.includes(node) ? node : "";
  const found = filterHistory(history, chosen, severity);
  const time = (ms: number): string => new Date(ms).toLocaleString(language);
  const by = (name: string): string => texts.alarmBy.replace("{name}", () => name);
  const lasted = (index: number): string => {
    const ms = lastedMs(history, index);
    return ms === null ? "" : ` - ${texts.alarmLasted.replace("{time}", () => duration(ms))}`;
  };
  return (
    <details>
      <summary>{texts.alarmHistory}</summary>
      <div className="nx-history-filters">
        <label>
          {texts.nodes}
          <select value={chosen} onChange={(event) => setNode(event.target.value)}>
            <option value="">{t.allNodes}</option>
            {nodes.map((id) => <option key={id} value={id}>{id}</option>)}
          </select>
        </label>
        <label>
          {t.severity}
          <select value={severity} onChange={(event) => setSeverity(event.target.value as Severity | "")}>
            <option value="">{t.allSeverities}</option>
            {SEVERITIES.map((item) => <option key={item} value={item}>{texts[SEVERITY_TEXT[item]]}</option>)}
          </select>
        </label>
        <button type="button" disabled={found.length === 0} onClick={() => saveFile("nexuswave-alarm-history.csv", historyCsv(history, found), "text/csv")}>
          {t.downloadHistory}
        </button>
      </div>
      {found.length === 0 ? <p className="nx-empty">{t.noMatch}</p> : null}
      <ul>
        {found.slice(0, shown).map(({ entry, index }) => (
          <li key={index}>
            {time(entry.at_ms)} - {entry.node_id} - {alarmText(entry.code, language, entry).title} - {texts[KIND_TEXT[entry.kind]]}
            {entry.actor === undefined ? "" : ` ${by(entry.actor)}`}
            {lasted(index)}
          </li>
        ))}
      </ul>
      {found.length > shown ? <button type="button" onClick={() => setShown(shown + 100)}>{t.showMore} ({found.length - shown})</button> : null}
    </details>
  );
}
