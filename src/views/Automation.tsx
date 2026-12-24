// NEXUSWAVE-STUDIO - audio automation: what is selected, manual override, calendar, schedule and history. It only selects a source
// and a profile: nothing here switches RF on.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import type { Session } from "../api/accounts";
import {
  releaseOverride, saveSchedule, selectByHand,
  type Automation as Data, type Entry, type Event, type Reason, type Schedule,
} from "../api/automation";
import { PanelHelp } from "../help/PanelHelp";
import type { Language, Texts } from "../locales/index";
import { STATE_TEXT, type LoadState } from "../loadState";
import { LoadNotice } from "../ui/components/LoadNotice";
import { Panel } from "../ui/components/Panel";
import { dated, dayName, failureText, nameOf, week } from "./automationFormat";
import { AUTOMATION_TEXTS, type AutomationTexts } from "./automationText";
import { Pick, ScheduleEditor } from "./ScheduleEditor";

export const HISTORY_SHOWN = 20;

const REASON_TEXT: Record<Reason, keyof AutomationTexts> = {
  default: "reasonDefault", schedule: "reasonSchedule", silence: "reasonSilence", manual: "reasonManual",
};
export const EVENT_TEXT: Record<Event["kind"], keyof AutomationTexts> = {
  change: "change", override_set: "overrideSet", override_released: "overrideReleased", override_expired: "overrideExpired",
  silence_fallback: "silenceFallback", silence_recovered: "silenceRecovered", schedule_saved: "scheduleSaved",
};

interface Props {
  data: Data;
  state: LoadState;
  session: Session | null;
  language: Language;
  texts: Texts;
}

export function Automation({ data, state, session, language, texts }: Props) {
  const t = AUTOMATION_TEXTS[language];
  const [draft, setDraft] = useState<Schedule | null>(null);
  const [problem, setProblem] = useState<unknown>(null);
  const [wanted, setWanted] = useState<{ source?: string; profile?: string }>({});
  const [minutes, setMinutes] = useState("");
  const { state: now, schedule } = data;
  // An observer reads; the server refuses its orders, so the controls are not offered.
  const operator = session !== null && session.role !== "observer" ? session : null;
  const editor = session !== null && (session.role === "admin" || session.role === "technician") ? session : null;

  // The next refresh shows the result.
  const run = (work: Promise<unknown>) => {
    setProblem(null);
    void work.catch((failure: unknown) => setProblem(failure));
  };
  const line = (entry: Entry, plan: Schedule) =>
    `${entry.start}-${entry.end} ${entry.name || entry.id}: ${nameOf(plan.sources, entry.source)} / ${nameOf(plan.profiles, entry.profile)}`;

  const view = () => {
    if (now === null || schedule === null) return state === "ready" ? <p>{t.off}</p> : null;
    const source = wanted.source ?? now.source;
    const profile = wanted.profile ?? now.profile;
    return (
      <>
        {now.simulated ? <p role="note">{texts.simulatedData}</p> : null}
        <p role="note">{t.selectionOnly}</p>
        <dl>
          <dt>{t.source}</dt>
          <dd>{nameOf(schedule.sources, now.source)}</dd>
          <dt>{t.profile}</dt>
          <dd>{nameOf(schedule.profiles, now.profile)}</dd>
          <dt>{t.reason}</dt>
          <dd>{t[REASON_TEXT[now.reason]]}</dd>
          <dt>{t.serverTime}</dt>
          <dd>{now.local_time} ({now.time_zone})</dd>
        </dl>
        {operator === null ? null : (
          <fieldset>
            <legend>{t.override}</legend>
            <Pick label={t.source} items={schedule.sources} value={source} onChange={(id) => setWanted({ ...wanted, source: id })} />
            <Pick label={t.profile} items={schedule.profiles} value={profile} onChange={(id) => setWanted({ ...wanted, profile: id })} />
            <label>
              {t.minutes}
              <input type="number" min={1} max={10080} value={minutes} onChange={(event) => setMinutes(event.target.value)} />
            </label>
            <button type="button" onClick={() => run(selectByHand({ source, profile }, minutes === "" ? null : Number(minutes), operator.token))}>
              {t.select}
            </button>
            {now.mode === "manual" ? <button type="button" onClick={() => run(releaseOverride(operator.token))}>{t.release}</button> : null}
          </fieldset>
        )}
        <h3>{t.calendar}</h3>
        <dl>
          {week(schedule).map(({ day, entries }) => (
            <div key={day}>
              <dt>{dayName(day, language)}</dt>
              {entries.length === 0 ? <dd>{t.nothing}</dd> : entries.map((entry) => <dd key={entry.id}>{line(entry, schedule)}</dd>)}
            </div>
          ))}
        </dl>
        {dated(schedule).length === 0 ? null : (
          <>
            <h4>{t.once}</h4>
            <ul>
              {dated(schedule).map((entry) => <li key={entry.id}>{entry.date} {line(entry, schedule)}</li>)}
            </ul>
          </>
        )}
        {editor === null ? null : draft === null ? (
          <button type="button" onClick={() => setDraft(structuredClone(schedule))}>{t.edit}</button>
        ) : (
          <>
            <ScheduleEditor draft={draft} onChange={setDraft} language={language} texts={t} />
            <button type="button" onClick={() => run(saveSchedule(draft, editor.token).then(() => setDraft(null)))}>{t.save}</button>
            <button type="button" onClick={() => { setDraft(null); setProblem(null); }}>{t.cancel}</button>
          </>
        )}
        {data.events.length === 0 ? null : (
          <details>
            <summary>{t.history}</summary>
            <ul>
              {[...data.events].reverse().slice(0, HISTORY_SHOWN).map((event) => (
                <li key={event.sequence}>
                  {new Date(event.time_ms).toLocaleString(language)} - {t[EVENT_TEXT[event.kind]]} - {nameOf(schedule.sources, event.source)}
                  {" / "}{nameOf(schedule.profiles, event.profile)}{event.by === undefined ? "" : ` - ${event.by}`}
                </li>
              ))}
            </ul>
          </details>
        )}
      </>
    );
  };

  return (
    <Panel id="automation" title={t.title} busy={state === "loading"}>
      <PanelHelp topic="automation" language={language} />
      {state === "ready" ? null : <LoadNotice state={state} text={texts[STATE_TEXT[state]]} />}
      {problem === null ? null : <p role="alert">{failureText(problem, t)}</p>}
      {view()}
    </Panel>
  );
}
