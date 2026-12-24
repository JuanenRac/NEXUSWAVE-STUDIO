// NEXUSWAVE-STUDIO - the free format groups and open data applications of an RDS station.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Form } from "../rds/config";
import { inputText } from "../rds/inputText";
import { FREE_TYPES, MAX_FREE_GROUPS, MAX_ODA, type FreeGroup, type Oda } from "../rds/live";
import type { Language } from "../locales/index";

export function RdsGroups({ language, form, change }: { language: Language; form: Form; change: (next: Partial<Form>) => void }) {
  const t = inputText(language);
  const setGroup = (index: number, next: Partial<FreeGroup>) => change({ freeGroups: form.freeGroups.map((group, at) => (at === index ? { ...group, ...next } : group)) });
  const setOda = (index: number, next: Partial<Oda>) => change({ oda: form.oda.map((application, at) => (at === index ? { ...application, ...next } : application)) });
  const types = (value: string, onChange: (value: string) => void) => (
    <label>
      {t("groupType")}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {(FREE_TYPES.includes(value) ? FREE_TYPES : [value, ...FREE_TYPES]).map((type) => <option key={type} value={type}>{type}</option>)}
      </select>
    </label>
  );
  const hex = (label: string, value: string, maxLength: number, onChange: (value: string) => void) => (
    <label>
      {t(label)}
      <input value={value} maxLength={maxLength} spellCheck={false} onChange={(event) => onChange(event.target.value.toUpperCase())} />
    </label>
  );
  return (
    <fieldset>
      <legend>{t("groups")}</legend>
      <p className="nx-rds-hint">{t("groupsHint")}</p>
      {form.freeGroups.map((group, index) => (
        <fieldset key={index}>
          <legend>{t("freeGroup")} {index + 1}</legend>
          {types(group.type, (type) => setGroup(index, { type }))}
          {hex("bits", group.bits, 2, (bits) => setGroup(index, { bits }))}
          {group.type.endsWith("B") ? null : hex("blockC", group.c, 4, (c) => setGroup(index, { c }))}
          {hex("blockD", group.d, 4, (d) => setGroup(index, { d }))}
          <button type="button" onClick={() => change({ freeGroups: form.freeGroups.filter((_, at) => at !== index) })}>{t("remove")}</button>
        </fieldset>
      ))}
      <button type="button" disabled={form.freeGroups.length >= MAX_FREE_GROUPS}
        onClick={() => change({ freeGroups: [...form.freeGroups, { type: "8A", bits: "00", c: "0000", d: "0000" }] })}>
        {t("add")}: {t("freeGroup")}
      </button>
      {form.oda.map((application, index) => (
        <fieldset key={index}>
          <legend>{t("application")} {index + 1}</legend>
          {types(application.type, (type) => setOda(index, { type }))}
          {hex("aid", application.aid, 4, (aid) => setOda(index, { aid }))}
          {hex("messageBits", application.message, 4, (message) => setOda(index, { message }))}
          <button type="button" onClick={() => change({ oda: form.oda.filter((_, at) => at !== index) })}>{t("remove")}</button>
        </fieldset>
      ))}
      <button type="button" disabled={form.oda.length >= MAX_ODA} onClick={() => change({ oda: [...form.oda, { type: "12A", aid: "0000", message: "0000" }] })}>
        {t("add")}: {t("application")}
      </button>
    </fieldset>
  );
}
