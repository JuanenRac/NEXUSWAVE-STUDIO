// NEXUSWAVE-STUDIO - the silences the nodes report, with their start and end, and the switch of their recording.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import type { Session } from "../api/accounts";
import { ApiError } from "../api/client";
import { fetchEmission, silenceLogSetting, type Silence } from "../api/emission";
import { refreshInterval } from "../config";
import { PanelHelp } from "../help/PanelHelp";
import type { Language, Texts } from "../locales/index";
import { failureState, STATE_TEXT } from "../loadState";
import { Panel } from "../ui/components/Panel";
import { clock, silenceCsv } from "./emissionFormat";
import { EMISSION_TEXTS } from "./emissionText";
import { silenceText } from "./silenceText";

const DASH = "\u2014";
const SHOWN = 100;

interface Props {
  active: boolean;
  token: string | null;
  session: Session | null;
  language: Language;
  texts: Texts;
}

function download(content: string): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type: "text/csv" }));
  link.download = "silence-log.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

export function SilenceLog({ active, token, session, language, texts }: Props) {
  const t = silenceText(language);
  const air = EMISSION_TEXTS[language];
  const editor = session !== null && (session.role === "admin" || session.role === "technician") ? session.token : null;
  const readWith = session?.token ?? token;
  const [on, setOn] = useState<boolean | null>(null);
  const [silences, setSilences] = useState<Silence[] | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [changed, setChanged] = useState(0);

  useEffect(() => {
    if (!active) return;
    let current = true;
    const load = () =>
      Promise.all([silenceLogSetting(readWith), fetchEmission(null, fetch, readWith)]).then(
        ([enabled, log]) => {
          if (!current) return;
          setOn(enabled);
          setSilences(log.silences ?? []);
          setProblem(null);
        },
        (failure: unknown) => {
          if (!current) return;
          setOn(null);
          setSilences(null);
          setProblem(failure instanceof ApiError && failure.status === 404 ? t("noService") : texts[STATE_TEXT[failureState(failure) as keyof typeof STATE_TEXT]]);
        },
      );
    void load();
    const timer = setInterval(() => void load(), refreshInterval());
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [active, readWith, language, changed]);

  const record = (enabled: boolean) => {
    if (editor === null) return;
    void silenceLogSetting(editor, enabled).then(
      (now) => {
        setOn(now);
        setChanged((count) => count + 1);
      },
      () => setProblem(t("notSaved")),
    );
  };
  const moment = (ms: number): string => new Date(ms).toLocaleString(language);

  return (
    <Panel id="silences" title={t("title")}>
      <PanelHelp topic="silences" language={language} />
      {problem !== null ? <p role="alert">{problem}</p> : null}
      {on === null || silences === null ? (problem === null ? <p className="nx-empty">{texts.loading}</p> : null) : (
        <>
          <label className="nx-check nx-record">
            <input type="checkbox" checked={on} disabled={editor === null} onChange={(event) => record(event.target.checked)} />
            {t("record")}
          </label>
          {on ? null : <p role="note">{t("isOff")}</p>}
          <div className="nx-history-filters">
            <button type="button" disabled={silences.length === 0} onClick={() => download(silenceCsv(silences))}>{air.csv}</button>
          </div>
          {silences.length === 0 ? <p className="nx-empty">{t("empty")}</p> : (
            <div className="nx-table nx-emission" tabIndex={0} role="region" aria-label={t("title")}>
              <table>
                <thead>
                  <tr>{[t("node"), air.start, air.end, air.length, air.marks].map((name) => <th key={name} scope="col">{name}</th>)}</tr>
                </thead>
                <tbody>
                  {silences.slice(0, SHOWN).map((entry) => (
                    <tr key={entry.sequence} data-reason="silence">
                      <td>{entry.node_id}</td>
                      <td>{moment(entry.start_ms)}</td>
                      <td>{entry.end_ms === undefined ? <strong>{t("ongoing")}</strong> : moment(entry.end_ms)}</td>
                      <td>{entry.end_ms === undefined ? DASH : clock(entry.end_ms - entry.start_ms)}</td>
                      <td>
                        {entry.simulated ? <span className="nx-chip" data-state="sim">{air.simulated}</span> : null}
                        {entry.interrupted ? <span className="nx-chip" data-state="warn">{air.interrupted}</span> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </Panel>
  );
}
