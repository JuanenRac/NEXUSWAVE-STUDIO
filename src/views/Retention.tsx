// NEXUSWAVE-STUDIO - how long the server keeps the history of readings: what is kept, the most that fits and changing it.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "../api/accounts";
import { ApiError } from "../api/client";
import { fetchRetention, saveRetention, type Retention as Data } from "../api/retention";
import { PanelHelp } from "../help/PanelHelp";
import { Locked } from "../visual/Locked";
import type { Language, Texts } from "../locales/index";
import { failureState, STATE_TEXT } from "../loadState";
import { Panel } from "../ui/components/Panel";
import { RETENTION_TEXTS } from "./retentionText";
import { ratio } from "../visual/model";
import { Facts, Ring } from "../visual/parts";

export const PRESETS = [24, 48, 168, 720] as const;
const size = (bytes: number): string =>
  bytes >= 1024 ** 3 ? `${(bytes / 1024 ** 3).toFixed(1)} GB` : `${(bytes / 1024 ** 2).toFixed(1)} MB`;

export function Retention({ active, token, session, language, texts }: { active: boolean; token: string | null; session: Session | null; language: Language; texts: Texts }) {
  const t = RETENTION_TEXTS[language];
  const editor = session !== null && (session.role === "admin" || session.role === "technician") ? session : null;
  const [data, setData] = useState<Data | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [typed, setTyped] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    let current = true;
    setMessage(null);
    void fetchRetention(fetch, token).then(
      (found) => {
        if (!current) return;
        setData(found);
        setProblem(null);
      },
      (failure: unknown) => {
        if (!current) return;
        setData(null);
        // A server from before this setting has no such route.
        setProblem(failure instanceof ApiError && failure.status === 404 ? t.noService : texts[STATE_TEXT[failureState(failure) as keyof typeof STATE_TEXT]]);
      },
    );
    return () => {
      current = false;
    };
  }, [active, token, language]);

  const change = (hours: number) => {
    if (data === null || editor === null) return;
    if (hours < data.retention_hours && !window.confirm(t.shorten)) return;
    setMessage(null);
    void saveRetention(hours, editor.token).then(
      (found) => {
        setData(found);
        setTyped(null);
        setMessage(t.saved);
      },
      (failure: unknown) => setMessage(failure instanceof ApiError && failure.status === 400 ? t.rejected : t.failed),
    );
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (typed !== null && typed !== "") change(Number(typed));
  };
  const hours = (value: number): string => t.hours.replace("{n}", String(value));

  return (
    <Panel id="retention" title={t.title}>
      <PanelHelp topic="retention" language={language} />
      {problem !== null ? <p role="alert">{problem}</p> : data === null ? <p className="nx-empty">{texts.loading}</p> : (
        <>
          <div className="nx-rings">
            <Ring share={ratio(data.retention_hours, data.max_hours)} value={hours(data.retention_hours)} label={t.current} />
          </div>
          <Facts items={[
            { icon: "clock", label: t.current, value: <span data-testid="retention-current">{data.retention_hours === 0 ? t.off : hours(data.retention_hours)}</span> },
            { icon: "shield", label: t.most, value: `${hours(data.max_hours)} (${t[data.limited_by]})` },
            { icon: "disk", label: t.used, value: size(data.used_bytes) },
            { icon: "chart", label: t.perDay, value: size(data.bytes_per_hour * 24) },
            { icon: "memory", label: t.free, value: data.disk_free_bytes === null ? "\u2014" : size(data.disk_free_bytes) },
          ]} />
          {data.kept ? null : <p role="note">{t.memoryOnly}</p>}
          {editor === null ? <Locked>{t.signIn}</Locked> : (
            <form onSubmit={submit}>
              <fieldset>
                <legend>{t.change}</legend>
                <label>
                  {t.field}
                  <input type="number" name="retention_hours" min={0} max={Math.max(data.max_hours, data.retention_hours)} step={1} required
                    value={typed ?? data.retention_hours} onChange={(event) => { setMessage(null); setTyped(event.target.value); }} />
                </label>{" "}
                <button type="submit" disabled={typed === null}>{t.save}</button>
                <p>
                  {PRESETS.filter((value) => value <= data.max_hours).map((value) => (
                    <button key={value} type="button" aria-pressed={value === data.retention_hours} disabled={value === data.retention_hours} onClick={() => change(value)}>
                      {hours(value)}
                    </button>
                  ))}
                </p>
              </fieldset>
            </form>
          )}
          {message === null ? null : <p role="status">{message}</p>}
        </>
      )}
    </Panel>
  );
}
