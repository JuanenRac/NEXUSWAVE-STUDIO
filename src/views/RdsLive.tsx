// NEXUSWAVE-STUDIO - the live texts of the RDS of a node: names and RadioTexts in turn, data, timetable and messages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import type { NodeState } from "../api/client";
import { FEATURES, fetchLive, previewLive, saveLive, testSource, type Live, type Programme, type Shown } from "../api/rdsLive";
import type { Language } from "../locales/index";
import { liveText } from "../rds/liveText";
import { RowList, type Field, type ListTexts, type Row } from "./RowList";

const SOURCE_TYPES = ["mqtt", "http", "webhook", "icy", "file"];
import stationLanguages from "../rds/stationLanguages.json";
// A Sunday, to name the days in the language of the page.
const weekdays = (language: Language): string[] =>
  Array.from({ length: 7 }, (_, day) => new Intl.DateTimeFormat(language === "pt" ? "pt-PT" : language, { weekday: "short", timeZone: "UTC" }).format(Date.UTC(2026, 0, 4 + day)));
const clock = (at: number, language: Language): string => new Intl.DateTimeFormat(language, { dateStyle: "medium", timeStyle: "short" }).format(at);

/** A frame of the sequence the owner of a station usually wants: its name, the time and the day. */
export const EXAMPLE_NAMES: Row[] = ["{name}", "{hhmm}", "{daymonth}"].map((text) => ({ enabled: true, text, seconds: 5, align: "center" }));

export function RdsLive({ language, nodes, token, settings }: { language: Language; nodes: NodeState[]; token: string; settings: string }) {
  const t = liveText(language);
  const [node, setNode] = useState("");
  const [live, setLive] = useState<Live | null>(null);
  const [draft, setDraft] = useState<Programme | null>(null);
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [moment, setMoment] = useState("");
  const [shown, setShown] = useState<{ at: string; result: Shown } | null>(null);
  const texts: ListTexts = { add: t("add"), remove: t("remove"), up: t("up"), keep: t("keep"), yes: t("yes"), no: t("no"), weekdays: weekdays(language) };
  const field = (key: string, kind: Field["kind"], more: Partial<Field> = {}): Field => ({ key, kind, label: t(key), ...more });
  const choices = (values: string[], label: (value: string) => string = t) => values.map((value) => ({ value, label: label(value) }));

  const receive = (next: Live) => {
    setLive(next);
    setDraft(next.programme);
    setFailed(false);
  };
  const fail = () => setFailed(true);
  const choose = (chosen: string) => {
    setNode(chosen);
    setLive(null);
    setDraft(null);
    setSaved(false);
    setShown(null);
    if (chosen !== "") void fetchLive(chosen, token).then(receive, fail);
  };
  const change = (more: Partial<Programme>) => {
    setDraft((old) => (old === null ? old : { ...old, ...more }));
    setSaved(false);
  };
  const save = () => {
    if (draft === null) return;
    setSaved(false);
    void saveLive(node, { ...draft, settings }, token).then((next) => {
      receive(next);
      setSaved(true);
    }, fail);
  };
  const tried = (at: string, work: Promise<Shown>) => void work.then((result) => setShown({ at, result }), () => setShown({ at, result: { ok: false, error: t("failed"), ps: null, radiotext: null } }));
  const result = (at: string) =>
    shown?.at !== at ? null : (
      <p role="status" className="nx-shown">
        {shown.result.ok === false ? shown.result.error : null}
        {shown.result.slot ? <strong>{shown.result.slot} </strong> : null}
        {(shown.result.ps ?? []).map((name, index) => <code key={index}>{name}</code>)}
        {shown.result.radiotext === null ? null : <span>{shown.result.radiotext}</span>}
      </p>
    );

  const nameFields: Field[] = [
    field("enabled", "check"),
    field("text", "text"),
    field("seconds", "number"),
    field("align", "select", { options: choices(["left", "center", "right"]) }),
  ];
  const textFields: Field[] = [
    field("enabled", "check"),
    field("text", "text"),
    field("by", "select", { options: choices(["time", "count"]) }),
    field("amount", "number"),
    field("every", "number"),
    field("from", "time"),
    field("to", "time"),
    field("date_from", "date"),
    field("date_to", "date"),
  ];
  const names = (rows: Row[], set: (rows: Row[]) => void) => (
    <RowList title={t("ps")} fields={nameFields} rows={rows} change={set} texts={texts} make={() => ({ enabled: true, text: "{name}", seconds: 5, align: "left" })}
      // What a placeholder gives is only known on the server: the preview shows it cut.
      extra={(row) => (!String(row.text).includes("{") && [...String(row.text)].length > 8 ? <small role="note">{t("cut")}</small> : null)} />
  );
  const radiotexts = (rows: Row[], set: (rows: Row[]) => void) => (
    <RowList title={t("radiotext")} fields={textFields} rows={rows} change={set} texts={texts} make={() => ({ enabled: true, text: "{name}", by: "time", amount: 30, every: 1 })} />
  );

  return (
    <section className="nx-rds-live" aria-labelledby="rds-live-title">
      <h3 id="rds-live-title">{t("live")}</h3>
      <p className="nx-rds-hint">{t("liveHint")}</p>
      <label>
        {t("node")}
        <select value={node} onChange={(event) => choose(event.target.value)}>
          <option value="">{t("choose")}</option>
          {nodes.map((entry) => <option key={entry.node_id} value={entry.node_id}>{entry.node_id}</option>)}
        </select>
      </label>
      {failed ? <p role="alert">{t("failed")}</p> : null}
      {draft === null || live === null ? null : (
        <>
          <label className="nx-check">
            <input type="checkbox" checked={draft.enabled} onChange={(event) => change({ enabled: event.target.checked })} />
            {t("liveOn")}
          </label>
          <p className="nx-rds-hint">{t("usesEditor")}</p>

          <div className="nx-rds-status" role="group" aria-label={t("onAir")}>
            <p><strong>{t("onAir")}:</strong> {live.slot ?? t("defaultContent")} {(live.ps ?? []).map((name, index) => <code key={index}>{name}</code>)} {live.radiotext}</p>
            {live.next === null ? null : <p><strong>{t("next")}:</strong> {clock(live.next.at_ms, language)} - {live.next.slot === "" ? t("defaultContent") : live.next.slot}</p>}
            {live.turn === null ? null : <p><strong>{t("remaining")}:</strong> {live.turn.left_s} s{live.turn.left_count === null ? "" : ` (${live.turn.left_count})`}</p>}
            {live.clock_ok ? null : <p role="alert">{t("clockOff")}</p>}
            {live.conflicts.length === 0 ? null : <p role="alert">{t("conflict")}: {live.conflicts.map((pair) => pair.join(" / ")).join(", ")}</p>}
            <button type="button" onClick={() => void fetchLive(node, token).then(setLive, fail)}>{t("refresh")}</button>
          </div>

          <fieldset>
            <legend>{t("switches")}</legend>
            {FEATURES.map((feature) => (
              <label key={feature} className="nx-check">
                <input
                  type="checkbox"
                  checked={!draft.off.includes(feature)}
                  onChange={(event) => change({ off: event.target.checked ? draft.off.filter((other) => other !== feature) : [...draft.off, feature] })}
                />
                {t(feature)}
              </label>
            ))}
          </fieldset>

          <details open>
            <summary>{t("ps")} / {t("radiotext")}</summary>
            <p className="nx-rds-hint">{t("placeholders")}</p>
            <p className="nx-rds-hint">{t("iec")}</p>
            <label>
              {t("language")}
              <select value={draft.language} onChange={(event) => change({ language: event.target.value })}>
                {stationLanguages.map(({ code, name }) => <option key={code} value={code} lang={code}>{name}</option>)}
              </select>
            </label>
            <label>
              {t("freqMhz")}
              <input type="number" min={87.5} max={108} step={0.1} value={draft.frequency_mhz ?? ""} onChange={(event) => change({ frequency_mhz: event.target.value === "" ? null : Number(event.target.value) })} />
            </label>
            {names(draft.ps, (ps) => change({ ps }))}
            <button type="button" onClick={() => change({ ps: EXAMPLE_NAMES.map((row) => ({ ...row })) })}>{t("example")}</button>
            {radiotexts(draft.radiotext, (radiotext) => change({ radiotext }))}
          </details>

          <details>
            <summary>{t("sources")}</summary>
            <p className="nx-rds-hint">{t("sourceNote")}</p>
            <RowList
              title={t("sources")}
              rows={draft.sources}
              change={(sources) => change({ sources })}
              texts={texts}
              make={(position) => ({ id: `source-${position + 1}`, enabled: true, type: "webhook", priority: position, rt_template: "{artist} - {title}", refresh_s: 10, max_age_s: 600, blocked: [] })}
              fields={[
                field("enabled", "check"),
                field("id", "text"),
                field("type", "select", { options: choices(SOURCE_TYPES, (value) => value.toUpperCase()) }),
                field("priority", "number"),
                field("url", "text", { when: (row) => row.type === "http" || row.type === "icy" }),
                field("topic", "text", { when: (row) => row.type === "mqtt" }),
                field("file", "text", { when: (row) => row.type === "file" }),
                field("field", "text", { when: (row) => row.type !== "icy" }),
                field("ps_template", "text"),
                field("rt_template", "text"),
                field("fallback", "text"),
                field("blocked", "words"),
                field("refresh_s", "number"),
                field("max_age_s", "number"),
              ]}
              extra={(row, _set, position) => (
                <>
                  <button type="button" onClick={() => tried(`source-${position}`, testSource(row, settings, token))}>{t("test")}</button>
                  {result(`source-${position}`)}
                  {live.sources.filter((entry) => entry.id === row.id).map((entry) => (
                    <small key={entry.id}>{entry.error ?? (entry.age_s === null ? "" : `${entry.age_s} s`)}</small>
                  ))}
                </>
              )}
            />
            <label>
              {t("text_case")}
              <select value={draft.text_case} onChange={(event) => change({ text_case: event.target.value })}>
                <option value="keep">{t("asIs")}</option>
                <option value="title">{t("titleCase")}</option>
                <option value="upper">{t("upper")}</option>
              </select>
            </label>
            <label>
              {t("delay_s")}
              <input type="number" min={0} max={60} value={draft.delay_s} onChange={(event) => change({ delay_s: Number(event.target.value) })} />
            </label>
            <RowList title={t("replace")} rows={draft.replace} change={(replace) => change({ replace })} texts={texts} make={() => ({ find: "", with: "" })} fields={[field("find", "text"), field("with", "text")]} />
          </details>

          <details>
            <summary>{t("slots")}</summary>
            <div className="nx-week" role="group" aria-label={t("week")}>
              {texts.weekdays.map((name, day) => (
                <div key={day}>
                  <strong>{name}</strong>
                  {draft.slots.filter((slot) => slot.enabled === true && ((slot.days as number[]).length === 0 || (slot.days as number[]).includes(day))).map((slot) => (
                    <span key={String(slot.name)} data-on={live.slot === slot.name}>{String(slot.from)}-{String(slot.to)} {String(slot.name)}</span>
                  ))}
                </div>
              ))}
            </div>
            <RowList
              title={t("slotName")}
              rows={draft.slots}
              change={(slots) => change({ slots })}
              texts={texts}
              make={(position) => ({ name: `${t("slotName")} ${position + 1}`, enabled: true, days: [], from: "08:00", to: "20:00", priority: 1, ps: [], radiotext: [], sources: [] })}
              fields={[
                field("enabled", "check"),
                field("name", "text"),
                field("days", "days"),
                field("from", "time"),
                field("to", "time"),
                field("date_from", "date"),
                field("date_to", "date"),
                { ...field("priority", "number"), label: t("slotPriority") },
                { ...field("sources", "words"), label: t("sourceIds") },
                field("pty", "optionalNumber"),
                field("tp", "flag"),
                field("ta", "flag"),
              ]}
              extra={(row, set) => (
                <>
                  {names(row.ps as Row[], (ps) => set({ ...row, ps }))}
                  {radiotexts(row.radiotext as Row[], (radiotext) => set({ ...row, radiotext }))}
                </>
              )}
            />
            <label>
              {t("override")}
              <select
                value={draft.override === null ? "-" : draft.override.slot}
                onChange={(event) => change({ override: event.target.value === "-" ? null : { slot: event.target.value, until_ms: draft.override?.until_ms ?? Date.now() + 3_600_000 } })}
              >
                <option value="-">{t("none")}</option>
                <option value="">{t("defaultContent")}</option>
                {draft.slots.map((slot) => <option key={String(slot.name)} value={String(slot.name)}>{String(slot.name)}</option>)}
              </select>
            </label>
            {draft.override === null ? null : (
              <label>
                {t("to")}
                <input
                  type="datetime-local"
                  onChange={(event) => {
                    const until = new Date(event.target.value).getTime();
                    if (Number.isFinite(until) && draft.override !== null) change({ override: { slot: draft.override.slot, until_ms: until } });
                  }}
                />
                <small>{clock(draft.override.until_ms, language)}</small>
              </label>
            )}
          </details>

          <details>
            <summary>{t("interrupts")}</summary>
            <RowList
              title={t("interrupts")}
              rows={draft.interrupts}
              change={(interrupts) => change({ interrupts })}
              texts={texts}
              make={() => ({ enabled: true, from: "12:00", to: "12:05", days: [], radiotext: "{name}" })}
              fields={[
                field("enabled", "check"),
                field("from", "time"),
                field("to", "time"),
                field("days", "days"),
                field("date_from", "date"),
                field("date_to", "date"),
                { ...field("ps", "text"), label: "PS" },
                { ...field("radiotext", "text"), label: "RadioText" },
              ]}
            />
          </details>

          <fieldset>
            <legend>{t("preview")}</legend>
            <label>
              {t("preview")}
              <input type="datetime-local" value={moment} onChange={(event) => setMoment(event.target.value)} />
            </label>
            <button type="button" disabled={moment === ""} onClick={() => tried("preview", previewLive({ ...draft, settings }, new Date(moment).getTime(), token))}>{t("show")}</button>
            {result("preview")}
          </fieldset>

          <button type="button" onClick={save}>{t("save")}</button>
          {saved ? <p role="status">{t("saved")}</p> : null}
        </>
      )}
    </section>
  );
}
