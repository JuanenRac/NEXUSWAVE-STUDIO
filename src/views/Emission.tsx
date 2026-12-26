// NEXUSWAVE-STUDIO - emission: what is on air, the switch to a reserve source on silence and the log of what was on air. It only
// selects a source and a profile: nothing here switches RF on.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "../api/accounts";
import { saveSchedule, type Automation, type Schedule } from "../api/automation";
import { ApiError } from "../api/client";
import { fetchEmission, type EmissionLog } from "../api/emission";
import { refreshInterval } from "../config";
import { PanelHelp } from "../help/PanelHelp";
import { Locked } from "../visual/Locked";
import type { Language, Texts } from "../locales/index";
import { failureState, STATE_TEXT, type LoadState } from "../loadState";
import { LoadNotice } from "../ui/components/LoadNotice";
import { Panel } from "../ui/components/Panel";
import { failureText, nameOf } from "./automationFormat";
import { AUTOMATION_TEXTS, type AutomationTexts } from "./automationText";
import { clock, emissionCsv } from "./emissionFormat";
import { EMISSION_TEXTS } from "./emissionText";
import { Pick } from "./ScheduleEditor";
import { CONSOLE_TEXTS } from "./consoleText";
import { Tile } from "./Tile";
import { Icon, type IconName } from "../visual/Icon";
import { Cards, Strip } from "../visual/Periods";
import { VISUAL_TEXTS } from "../visual/text";
import { useSimulatedSource } from "../simulated";
import { Donut } from "../visual/Donut";
import { SourceSwitch } from "../visual/SourceSwitch";
import { paletteOf, segments, shares } from "../visual/model";

export const SPANS = [
  { id: "1h", label: "1 h", ms: 3_600_000 },
  { id: "24h", label: "24 h", ms: 86_400_000 },
  { id: "7d", label: "7 d", ms: 604_800_000 },
  { id: "all", label: null, ms: null },
] as const;

const REASON_TEXT = { default: "reasonDefault", schedule: "reasonSchedule", silence: "reasonSilence", manual: "reasonManual" } as const;
const DASH = "\u2014";

interface Props {
  automation: Automation;
  state: LoadState;
  /** The area is the one shown: the log is not asked for otherwise. */
  active: boolean;
  token: string | null;
  session: Session | null;
  language: Language;
  texts: Texts;
}

function SilenceForm({ schedule, token, t, auto }: { schedule: Schedule; token: string; t: (typeof EMISSION_TEXTS)["en"]; auto: AutomationTexts }) {
  const [draft, setDraft] = useState<Schedule["silence"] | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const silence = draft ?? schedule.silence;
  const set = (change: Partial<Schedule["silence"]>) => {
    setMessage(null);
    setDraft({ ...silence, ...change });
  };
  const save = (event: FormEvent) => {
    event.preventDefault();
    void saveSchedule({ ...schedule, silence }, token).then(
      () => {
        setDraft(null);
        setMessage(t.saved);
      },
      (failure: unknown) => setMessage(failureText(failure, auto)),
    );
  };
  // The server takes milliseconds; a person thinks in seconds.
  const seconds = (label: string, key: "after_ms" | "recover_after_ms") => (
    <label>
      {label}
      <input type="number" name={key} min={0.1} max={86400} step={0.1} required value={silence[key] / 1000}
        onChange={(event) => set({ [key]: Math.round(Number(event.target.value) * 1000) })} />
    </label>
  );
  return (
    <form onSubmit={save}>
      <fieldset>
        <legend>{t.settings}</legend>
        <label className="nx-check">
          <input type="checkbox" checked={silence.enabled} onChange={(event) => set({ enabled: event.target.checked })} />
          {auto.silenceOn}
        </label>
        <label>
          {auto.threshold}
          <input type="number" name="threshold_dbfs" min={-120} max={0} step={1} required value={silence.threshold_dbfs}
            onChange={(event) => set({ threshold_dbfs: Number(event.target.value) })} />
        </label>
        {seconds(t.after, "after_ms")}
        {seconds(t.recover, "recover_after_ms")}
        <Pick label={auto.fallback} items={schedule.sources} value={silence.fallback_source} onChange={(fallback_source) => set({ fallback_source })} />
        <br />
        <button type="submit" disabled={draft === null}>{auto.save}</button>{" "}
        {draft === null ? null : <button type="button" onClick={() => { setDraft(null); setMessage(null); }}>{auto.cancel}</button>}
        {message === null ? null : <p role="status">{message}</p>}
      </fieldset>
    </form>
  );
}

function download(content: string): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type: "text/csv" }));
  link.download = "emission-log.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

export function Emission({ automation, state, active, token, session, language, texts }: Props) {
  const t = EMISSION_TEXTS[language];
  const auto = AUTOMATION_TEXTS[language];
  const { state: now, schedule } = automation;
  const editor = session !== null && (session.role === "admin" || session.role === "technician") ? session : null;
  const [span, setSpan] = useState<(typeof SPANS)[number]["id"]>("24h");
  const [log, setLog] = useState<EmissionLog | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    let current = true;
    const load = () =>
      fetchEmission(SPANS.find((item) => item.id === span)!.ms, fetch, token).then(
        (found) => {
          if (!current) return;
          setLog(found);
          setProblem(null);
        },
        (failure: unknown) => {
          if (!current) return;
          setLog(null);
          // A server from before the log has no such route.
          setProblem(failure instanceof ApiError && failure.status === 404 ? t.noService : texts[STATE_TEXT[failureState(failure) as keyof typeof STATE_TEXT]]);
        },
      );
    void load();
    const timer = setInterval(() => void load(), refreshInterval());
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [active, token, span, language]);

  useSimulatedSource(log?.simulated === true);
  const moment = (ms: number): string => new Date(ms).toLocaleString(language);
  const open = log?.entries.find((entry) => entry.end_ms === undefined);
  const tile = (icon: IconName, name: string, value: string, note?: string, level?: "ok" | "warn") => (
    <Tile icon={icon} label={name} value={value} note={note} level={level} />
  );
  const v = VISUAL_TEXTS[language];
  // The strip starts where the time asked for does, or with the oldest period kept.
  const from = (entries: readonly { start_ms: number }[]): number => {
    const ms = SPANS.find((item) => item.id === span)!.ms;
    return ms === null ? Math.min(...entries.map((entry) => entry.start_ms)) : Date.now() - ms;
  };

  return (
    <>
      <Panel id="silence" title={t.silence} busy={state === "loading"}>
        <PanelHelp topic="silence" language={language} />
        {state === "ready" ? null : <LoadNotice state={state} text={texts[STATE_TEXT[state]]} />}
        {now === null || schedule === null ? (state === "ready" ? <p className="nx-empty">{auto.off}</p> : null) : (
          <>
            <p role="note">{auto.selectionOnly}</p>
            <SourceSwitch label={t.onAir} sources={schedule.sources} on={now.source} reserve={schedule.silence.fallback_source} armed={schedule.silence.enabled} />
            <div className="nx-tiles">
              {tile("tx", t.onAir, nameOf(schedule.sources, now.source), open === undefined ? undefined : `${t.since} ${moment(open.start_ms)}`,
                now.reason === "silence" ? "warn" : "ok")}
              {tile("profile", auto.profile, nameOf(schedule.profiles, now.profile))}
              {tile("info", auto.reason, auto[REASON_TEXT[now.reason]])}
              {tile("mute", t.switchState, schedule.silence.enabled ? t.switchOn : t.switchOff, `${auto.fallback}: ${nameOf(schedule.sources, schedule.silence.fallback_source)}`)}
            </div>
            {editor === null ? <Locked>{t.signIn}</Locked> : <SilenceForm schedule={schedule} token={editor.token} t={t} auto={auto} />}
          </>
        )}
      </Panel>
      <Panel id="emission" title={t.log}>
        <PanelHelp topic="emission" language={language} />
        <div className="nx-history-filters">
          <label>{t.range}
            <select data-testid="emission-span" value={span} onChange={(event) => setSpan(event.target.value as typeof span)}>
              {SPANS.map((item) => <option key={item.id} value={item.id}>{item.label ?? t.all}</option>)}
            </select>
          </label>
          <button type="button" disabled={log === null || log.entries.length === 0} onClick={() => log !== null && download(emissionCsv(log.entries))}>{t.csv}</button>
        </div>
        {problem !== null ? <p role="alert">{problem}</p> : log === null ? <p className="nx-empty">{texts.loading}</p> : (
          <>
            {log.available ? null : <p role="note">{t.notRecording}</p>}
            {log.entries.length === 0 ? <p className="nx-empty">{t.empty}</p> : (
              <>
              <Strip label={t.log} shareLabel={v.share} items={log.entries} from={from(log.entries)} to={Date.now()}
                name={(entry) => entry.source_name} describe={(entry) => `${moment(entry.start_ms)} - ${entry.source_name} / ${entry.profile_name}`} />
              <Donut label={v.share} centre="%" parts={shares(segments(log.entries, from(log.entries), Date.now()), (entry) => entry.source_name)
                .map((share) => ({ key: share.name, label: share.name, value: share.percent, colour: paletteOf(share.name) }))} />
              <Cards label={v.listView} more={CONSOLE_TEXTS[language].showMore} items={log.entries} render={(entry) => (
                <li key={entry.sequence} className="nx-event" data-tone={entry.reason === "silence" ? "warn" : entry.end_ms === undefined ? "ok" : undefined}>
                  <Icon name={entry.reason === "silence" ? "mute" : entry.reason === "manual" ? "user" : entry.reason === "schedule" ? "calendar" : "source"} size={22} />
                  <strong>{entry.source_name}</strong>
                  <span>{entry.profile_name} · {auto[REASON_TEXT[entry.reason]]}{entry.by === undefined ? "" : ` (${entry.by})`}</span>
                  <span className="nx-event-time">{moment(entry.start_ms)}</span>
                  <span className="nx-event-time">{entry.end_ms === undefined ? t.onAir : clock(entry.end_ms - entry.start_ms)}</span>
                  {entry.interrupted ? <span className="nx-chip" data-state="warn">{t.interrupted}</span> : null}
                </li>
              )} />
              <details>
                <summary>{v.tableView}</summary>
              <div className="nx-table nx-emission" tabIndex={0} role="region" aria-label={t.log}>
                <table>
                  <thead>
                    <tr>{[t.start, t.end, t.length, auto.source, auto.profile, auto.reason, t.marks].map((name) => <th key={name} scope="col">{name}</th>)}</tr>
                  </thead>
                  <tbody>
                    {log.entries.map((entry) => (
                      <tr key={entry.sequence} data-reason={entry.reason}>
                        <td>{moment(entry.start_ms)}</td>
                        <td>{entry.end_ms === undefined ? <strong>{t.onAir}</strong> : moment(entry.end_ms)}</td>
                        <td>{entry.end_ms === undefined ? DASH : clock(entry.end_ms - entry.start_ms)}</td>
                        <td>{entry.source_name}</td>
                        <td>{entry.profile_name}</td>
                        <td>{auto[REASON_TEXT[entry.reason]]}{entry.by === undefined ? "" : ` (${entry.by})`}</td>
                        <td>
                          {entry.interrupted ? <span className="nx-chip" data-state="warn">{t.interrupted}</span> : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </details>
              </>
            )}
          </>
        )}
      </Panel>
    </>
  );
}
