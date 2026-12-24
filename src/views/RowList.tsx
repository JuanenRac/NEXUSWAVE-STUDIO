// NEXUSWAVE-STUDIO - a list of rows that can be added, moved up and removed, edited by a description of its fields.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { ReactNode } from "react";

export type Row = Record<string, unknown>;

export interface Field {
  key: string;
  /** `words`: a list written with commas. `days`: the days of the week. `flag`: unchanged, yes or no. */
  kind: "text" | "number" | "optionalNumber" | "check" | "select" | "time" | "date" | "words" | "days" | "flag";
  label: string;
  options?: { value: string; label: string }[];
  /** A field that only some rows have. */
  when?: (row: Row) => boolean;
}

export interface ListTexts {
  add: string;
  remove: string;
  up: string;
  keep: string;
  yes: string;
  no: string;
  /** Short names of the days, Sunday first. */
  weekdays: string[];
}

/** The row with a value set; a value that is empty leaves the row without it. */
const put = (row: Row, key: string, value: unknown): Row => {
  const next = { ...row };
  if (value === undefined) delete next[key];
  else next[key] = value;
  return next;
};

function Input({ field, row, change, texts }: { field: Field; row: Row; change: (row: Row) => void; texts: ListTexts }) {
  const value = row[field.key];
  const set = (next: unknown) => change(put(row, field.key, next));
  if (field.kind === "check") {
    return (
      <label className="nx-check">
        <input type="checkbox" checked={value === true} onChange={(event) => set(event.target.checked)} />
        {field.label}
      </label>
    );
  }
  if (field.kind === "days") {
    const days = Array.isArray(value) ? (value as number[]) : [];
    return (
      <fieldset className="nx-days">
        <legend>{field.label}</legend>
        {texts.weekdays.map((name, day) => (
          <label key={day} className="nx-check">
            <input type="checkbox" checked={days.includes(day)} onChange={(event) => set(event.target.checked ? [...days, day].sort() : days.filter((other) => other !== day))} />
            {name}
          </label>
        ))}
      </fieldset>
    );
  }
  if (field.kind === "select" || field.kind === "flag") {
    const options = field.kind === "flag"
      ? [{ value: "", label: texts.keep }, { value: "true", label: texts.yes }, { value: "false", label: texts.no }]
      : (field.options ?? []);
    return (
      <label>
        {field.label}
        <select
          value={value === undefined ? "" : String(value)}
          onChange={(event) => set(field.kind === "select" ? event.target.value : event.target.value === "" ? undefined : event.target.value === "true")}
        >
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
    );
  }
  const type = field.kind === "number" || field.kind === "optionalNumber" ? "number" : field.kind === "words" ? "text" : field.kind;
  return (
    <label>
      {field.label}
      <input
        type={type}
        spellCheck={false}
        value={Array.isArray(value) ? value.join(",") : value === undefined ? "" : String(value)}
        onChange={(event) => {
          const text = event.target.value;
          if (field.kind === "words") set(text === "" ? [] : text.split(",").map((word) => word.trimStart()));
          else if (field.kind === "number") set(Number(text));
          else if (field.kind === "optionalNumber") set(text === "" ? undefined : Number(text));
          else if (field.kind === "date" || field.key === "url" || field.key === "topic" || field.key === "file" || field.key === "field") set(text === "" ? undefined : text);
          else set(text);
        }}
      />
    </label>
  );
}

export function RowList({ title, fields, rows, make, change, texts, extra }: {
  title: string;
  fields: Field[];
  rows: Row[];
  make: (position: number) => Row;
  change: (rows: Row[]) => void;
  texts: ListTexts;
  /** More under a row, such as its own lists or a button. */
  extra?: (row: Row, change: (row: Row) => void, position: number) => ReactNode;
}) {
  return (
    <div className="nx-rows">
      <h4>{title}</h4>
      {rows.map((row, position) => {
        const set = (next: Row) => change(rows.map((other, at) => (at === position ? next : other)));
        return (
          <fieldset key={position} className="nx-row">
            <legend>{title} {position + 1}</legend>
            {fields.filter((field) => field.when === undefined || field.when(row)).map((field) => (
              <Input key={field.key} field={field} row={row} change={set} texts={texts} />
            ))}
            {extra?.(row, set, position)}
            <div className="nx-row-actions">
              <button type="button" disabled={position === 0} aria-label={`${texts.up}: ${title} ${position + 1}`} onClick={() => change([...rows.slice(0, position - 1), row, rows[position - 1], ...rows.slice(position + 1)])}>
                {texts.up}
              </button>
              <button type="button" aria-label={`${texts.remove}: ${title} ${position + 1}`} onClick={() => change(rows.filter((_, at) => at !== position))}>{texts.remove}</button>
            </div>
          </fieldset>
        );
      })}
      <button type="button" aria-label={`${texts.add}: ${title}`} onClick={() => change([...rows, make(rows.length)])}>{texts.add}</button>
    </div>
  );
}
