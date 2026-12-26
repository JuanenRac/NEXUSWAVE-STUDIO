// NEXUSWAVE-STUDIO - the emergency alarms and tests the server recorded: who, when, how long and how each one ended.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import { fetchEmission } from "../api/emission";
import type { Warning } from "../api/warnings";
import { refreshInterval } from "../config";
import { PanelHelp } from "../help/PanelHelp";
import type { Language, Texts } from "../locales/index";
import { failureState, STATE_TEXT } from "../loadState";
import { alertText } from "../rds/alertText";
import { Panel } from "../ui/components/Panel";
import { Icon } from "../visual/Icon";
import { Cards } from "../visual/Periods";
import { VISUAL_TEXTS } from "../visual/text";
import { CONSOLE_TEXTS } from "./consoleText";

const SHOWN = 100;

export function WarningLog({ active, token, language, texts }: { active: boolean; token: string | null; language: Language; texts: Texts }) {
  const t = alertText(language);
  const [warnings, setWarnings] = useState<Warning[] | null | undefined>(undefined);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return undefined;
    let current = true;
    const load = () =>
      fetchEmission(null, fetch, token).then(
        (log) => {
          if (!current) return;
          setWarnings(log.warnings);
          setProblem(null);
        },
        (failure: unknown) => current && setProblem(texts[STATE_TEXT[failureState(failure) as keyof typeof STATE_TEXT]]),
      );
    void load();
    const timer = setInterval(() => void load(), refreshInterval());
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [active, token, language]);

  const moment = (ms: number): string => new Date(ms).toLocaleString(language);
  // A warning held by a node has the node as its author.
  const who = (warning: Warning, name: string): string => (name === warning.node_id ? t("atNode") : name);
  return (
    <Panel id="warnings" title={t("logTitle")}>
      <PanelHelp topic="warnings" language={language} />
      <p role="note">{t("unverified")}</p>
      {problem !== null ? <p role="alert">{problem}</p> : warnings === undefined ? <p className="nx-empty">{texts.loading}</p> : warnings === null ? <p className="nx-empty">{t("logNone")}</p> : warnings.length === 0 ? (
        <p className="nx-empty">{t("logEmpty")}</p>
      ) : (
        <>
        <Cards label={VISUAL_TEXTS[language].listView} more={CONSOLE_TEXTS[language].showMore} items={warnings.slice(0, SHOWN)} render={(warning) => (
          <li key={warning.sequence} className="nx-event" data-tone={warning.state === "alarm" ? "error" : "warn"}>
            <Icon name={warning.state === "alarm" ? "critical" : "warn"} size={22} />
            <strong>{t(warning.state)}</strong>
            <span>{warning.node_id}</span>
            <span className="nx-event-time">{moment(warning.start_ms)}</span>
            <span className="nx-event-time">{warning.end_ms === undefined ? t("ongoing") : moment(warning.end_ms)}</span>
            {warning.simulated ? <span className="nx-chip" data-state="sim">{t("simulated")}</span> : null}
          </li>
        )} />
        <details>
          <summary>{VISUAL_TEXTS[language].tableView}</summary>
        <div className="nx-table" tabIndex={0} role="region" aria-label={t("logTitle")}>
          <table>
            <thead>
              <tr>{(["kind", "node", "start", "finish", "by", "howEnded"] as const).map((name) => <th key={name} scope="col">{t(name)}</th>)}</tr>
            </thead>
            <tbody>
              {warnings.slice(0, SHOWN).map((warning) => (
                <tr key={warning.sequence}>
                  <td>{t(warning.state)}{warning.simulated ? <span className="nx-chip" data-state="sim">{t("simulated")}</span> : null}</td>
                  <td>{warning.node_id}</td>
                  <td>{moment(warning.start_ms)}</td>
                  <td>{warning.end_ms === undefined ? <strong>{t("ongoing")}</strong> : moment(warning.end_ms)}</td>
                  <td>{who(warning, warning.by)}</td>
                  <td>{warning.end_reason === undefined ? "" : `${t(warning.end_reason)}${warning.ended_by === undefined ? "" : ` (${who(warning, warning.ended_by)})`}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </details>
        </>
      )}
    </Panel>
  );
}
