// NEXUSWAVE-STUDIO - editor of the schedule of the audio automation. The server checks what is saved.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { DAYS, type Choice, type Entry, type Item, type Schedule } from "../api/automation";
import type { Language } from "../locales/index";
import { dayName, freeId, nameOf, newEntry } from "./automationFormat";
import type { AutomationTexts } from "./automationText";

export function Pick({ label, items, value, onChange }: { label: string; items: Item[]; value: string; onChange: (id: string) => void }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {items.map((item) => (
          <option key={item.id} value={item.id}>{nameOf(items, item.id)}</option>
        ))}
      </select>
    </label>
  );
}

interface Props {
  draft: Schedule;
  onChange: (next: Schedule) => void;
  language: Language;
  texts: AutomationTexts;
}

export function ScheduleEditor({ draft, onChange, language, texts: t }: Props) {
  const set = (change: Partial<Schedule>) => onChange({ ...draft, ...change });
  const setEntry = (index: number, next: Entry) => set({ entries: draft.entries.map((entry, i) => (i === index ? next : entry)) });
  const choices = (value: Choice, apply: (change: Partial<Choice>) => void) => (
    <>
      <Pick label={t.source} items={draft.sources} value={value.source} onChange={(source) => apply({ source })} />
      <Pick label={t.profile} items={draft.profiles} value={value.profile} onChange={(profile) => apply({ profile })} />
    </>
  );
  const items = (title: string, list: Item[], prefix: string, apply: (next: Item[]) => void) => (
    <fieldset>
      <legend>{title}</legend>
      {list.map((item, index) => (
        <div key={index}>
          <label>
            {t.id}
            <input value={item.id} maxLength={63} spellCheck={false}
              onChange={(event) => apply(list.map((old, i) => (i === index ? { ...old, id: event.target.value } : old)))} />
          </label>
          <label>
            {t.name}
            <input value={item.name} maxLength={64}
              onChange={(event) => apply(list.map((old, i) => (i === index ? { ...old, name: event.target.value } : old)))} />
          </label>
          <button type="button" disabled={list.length === 1} onClick={() => apply(list.filter((_old, i) => i !== index))}>{t.remove}</button>
        </div>
      ))}
      <button type="button" onClick={() => apply([...list, { id: freeId(list, prefix), name: "" }])}>{t.add}</button>
    </fieldset>
  );
  const silence = draft.silence;
  const number = (label: string, key: "threshold_dbfs" | "after_ms" | "recover_after_ms") => (
    <label>
      {label}
      <input type="number" value={silence[key]} onChange={(event) => set({ silence: { ...silence, [key]: Number(event.target.value) } })} />
    </label>
  );

  return (
    <>
      <label>
        {t.timeZone}
        <input value={draft.time_zone} maxLength={64} spellCheck={false} onChange={(event) => set({ time_zone: event.target.value })} />
      </label>
      {items(t.sources, draft.sources, "source", (sources) => set({ sources }))}
      {items(t.profiles, draft.profiles, "profile", (profiles) => set({ profiles }))}
      <fieldset>
        <legend>{t.defaults}</legend>
        {choices(draft.default, (change) => set({ default: { ...draft.default, ...change } }))}
      </fieldset>
      <fieldset>
        <legend>{t.entries}</legend>
        {draft.entries.map((entry, index) => (
          <fieldset key={entry.id}>
            <legend>{entry.name || entry.id}</legend>
            <label>
              {t.name}
              <input value={entry.name} maxLength={64} onChange={(event) => setEntry(index, { ...entry, name: event.target.value })} />
            </label>
            <label>
              <input type="checkbox" checked={entry.date === undefined}
                onChange={(event) => {
                  const { days, date, ...rest } = entry;
                  setEntry(index, event.target.checked ? { ...rest, days: [...DAYS] } : { ...rest, date: new Date().toISOString().slice(0, 10) });
                }} />
              {t.weekly}
            </label>
            {entry.date === undefined ? (
              DAYS.map((day) => (
                <label key={day}>
                  <input type="checkbox" checked={entry.days?.includes(day) === true}
                    onChange={(event) =>
                      setEntry(index, { ...entry, days: DAYS.filter((name) => (name === day ? event.target.checked : entry.days?.includes(name))) })} />
                  {dayName(day, language)}
                </label>
              ))
            ) : (
              <label>
                {t.date}
                <input type="date" value={entry.date} onChange={(event) => setEntry(index, { ...entry, date: event.target.value })} />
              </label>
            )}
            <label>
              {t.start}
              <input type="time" value={entry.start} onChange={(event) => setEntry(index, { ...entry, start: event.target.value })} />
            </label>
            <label>
              {t.end}
              <input type="time" value={entry.end} onChange={(event) => setEntry(index, { ...entry, end: event.target.value })} />
            </label>
            {choices(entry, (change) => setEntry(index, { ...entry, ...change }))}
            <button type="button" onClick={() => set({ entries: draft.entries.filter((_old, i) => i !== index) })}>{t.remove}</button>
          </fieldset>
        ))}
        <button type="button" onClick={() => set({ entries: [...draft.entries, newEntry(draft)] })}>{t.add}</button>
      </fieldset>
      <fieldset>
        <legend>{t.silence}</legend>
        <label>
          <input type="checkbox" checked={silence.enabled} onChange={(event) => set({ silence: { ...silence, enabled: event.target.checked } })} />
          {t.silenceOn}
        </label>
        {number(t.threshold, "threshold_dbfs")}
        {number(t.after, "after_ms")}
        {number(t.recover, "recover_after_ms")}
        <Pick label={t.fallback} items={draft.sources} value={silence.fallback_source}
          onChange={(fallback_source) => set({ silence: { ...silence, fallback_source } })} />
      </fieldset>
    </>
  );
}
