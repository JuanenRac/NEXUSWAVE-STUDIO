// NEXUSWAVE-STUDIO - the timetable an RDS node follows by itself.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Form, Key } from "../rds/config";
import { inputText } from "../rds/inputText";
import { MAX_SLOTS, newSlot, type Slot } from "../rds/live";
import { PTY_NAMES } from "../rds/text";
import type { Language } from "../locales/index";

// A Sunday is day 0 of this count; 4 January 2026 was one.
const weekday = (language: Language, day: number): string =>
  new Intl.DateTimeFormat(language === "pt" ? "pt-PT" : language, { weekday: "short", timeZone: "UTC" }).format(Date.UTC(2026, 0, 4 + day));

type Props = { language: Language; form: Form; set: (key: Key, value: string) => void; change: (next: Partial<Form>) => void };

export function RdsTimetable({ language, form, set, change }: Props) {
  const t = inputText(language);
  const update = (index: number, next: Partial<Slot>) => change({ slots: form.slots.map((slot, at) => (at === index ? { ...slot, ...next } : slot)) });
  const text = (index: number, key: "ps" | "radiotext" | "ptyn" | "long_ps", label: string, maxLength: number) => (
    <label>
      {label}
      <input value={form.slots[index][key]} maxLength={maxLength} spellCheck={false} onChange={(event) => update(index, { [key]: event.target.value })} />
    </label>
  );
  const flag = (index: number, key: "tp" | "ta" | "music", label: string) => (
    <label>
      {label}
      <select value={form.slots[index][key]} onChange={(event) => update(index, { [key]: event.target.value })}>
        <option value="">{t("unchanged")}</option>
        <option value="1">{t("yes")}</option>
        <option value="0">{t("no")}</option>
      </select>
    </label>
  );
  return (
    <fieldset>
      <legend>{t("timetable")}</legend>
      <p className="nx-rds-hint">{t("timetableHint")}</p>
      <label className="nx-check">
        <input type="checkbox" checked={form.fields.schedule === "1"} onChange={(event) => set("schedule", event.target.checked ? "1" : "0")} />
        {t("followTimetable")}
      </label>
      {form.slots.map((slot, index) => (
        <fieldset key={index}>
          <legend>{t("entry")} {index + 1}</legend>
          <label className="nx-check">
            <input type="checkbox" checked={slot.on === "1"} onChange={(event) => update(index, { on: event.target.checked ? "1" : "0" })} />
            {t("entryOn")}
          </label>
          <fieldset>
            <legend>{t("days")}</legend>
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <label key={day} className="nx-check">
                <input type="checkbox" checked={slot.days.includes(String(day))}
                  onChange={(event) => update(index, { days: [1, 2, 3, 4, 5, 6, 7].filter((other) => (other === day ? event.target.checked : slot.days.includes(String(other)))).join("") })} />
                {weekday(language, day % 7)}
              </label>
            ))}
          </fieldset>
          <label>
            {t("from")}
            <input type="time" value={slot.from} onChange={(event) => update(index, { from: event.target.value })} />
          </label>
          <label>
            {t("to")}
            <input type="time" value={slot.to} onChange={(event) => update(index, { to: event.target.value })} />
          </label>
          {text(index, "ps", "PS", 8)}
          {text(index, "radiotext", "RadioText", 64)}
          {text(index, "ptyn", "PTYN", 8)}
          {text(index, "long_ps", "Long PS", 32)}
          <label>
            PTY
            <select value={slot.pty} onChange={(event) => update(index, { pty: event.target.value })}>
              <option value="">{t("unchanged")}</option>
              {PTY_NAMES[language].map((name, number) => <option key={number} value={String(number)}>{number} {name}</option>)}
            </select>
          </label>
          {flag(index, "tp", "TP")}
          {flag(index, "ta", "TA")}
          {flag(index, "music", "M/S")}
          <button type="button" onClick={() => change({ slots: form.slots.filter((_, at) => at !== index) })}>{t("remove")}: {t("entry")} {index + 1}</button>
        </fieldset>
      ))}
      <button type="button" disabled={form.slots.length >= MAX_SLOTS} onClick={() => change({ slots: [...form.slots, newSlot()] })}>
        {t("add")}: {t("entry")}
      </button>
    </fieldset>
  );
}
