// NEXUSWAVE-STUDIO - the history of the alarms: filtered by node and severity, shown in parts and downloaded as CSV.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import { alarmText } from "../alarms/catalogue";
import { SEVERITIES, type HistoryEntry, type Severity } from "../api/alarms";
import type { Language, Texts } from "../locales/index";
import { Icon } from "../visual/Icon";
import { Donut } from "../visual/Donut";
import { Bar } from "../visual/parts";
import { duration,filterHistory, historyCsv, lastedMs } from "./alarmFormat";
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
      <div className="nx-charts-row">
        <Donut label={t.severity} chosen={severity} onPick={(key) => setSeverity(severity === key ? "" : (key as Severity))}
          parts={SEVERITIES.map((item) => ({ key: item, label: texts[SEVERITY_TEXT[item]], tone: item === "critical" ? "error" : item === "warning" ? "warn" : "ok", value: filterHistory(history, chosen, item).length }))} />
        <div className="nx-nodebars" role="group" aria-label={texts.nodes}>
          {nodes.map((id) => {
            const count = filterHistory(history, id, severity).length;
            return (
              <div key={id}>
                <button type="button" aria-pressed={chosen === id} onClick={() => setNode(chosen === id ? "" : id)}>
                  <span>{id}</span>
                  <Bar share={count / Math.max(1, history.length)} />
                  <strong>{count}</strong>
                </button>
              </div>
            );
          })}
        </div>
      </div>
      {found.length === 0 ? <p className="nx-empty">{t.noMatch}</p> : null}
      <ul className="nx-events">
        {found.slice(0, shown).map(({ entry, index }) => (
          <li key={index} className="nx-event" data-tone={entry.kind === "cleared" ? "ok" : entry.severity === "critical" ? "error" : entry.severity === "warning" ? "warn" : undefined}>
            <Icon name={entry.kind === "cleared" ? "ok" : entry.kind === "acknowledged" ? "user" : entry.severity === "critical" ? "critical" : entry.severity === "warning" ? "warn" : "info"} size={22} />
            <strong>{alarmText(entry.code, language, entry).title}</strong>
            <span>{entry.node_id} - {texts[KIND_TEXT[entry.kind]]}{entry.actor === undefined ? "" : ` ${by(entry.actor)}`}{lasted(index)}</span>
            <span className="nx-event-time">{time(entry.at_ms)}</span>
          </li>
        ))}
      </ul>
      {found.length > shown ? <button type="button" onClick={() => setShown(shown + 100)}>{t.showMore} ({found.length - shown})</button> : null}
    </details>
  );
}
