// NEXUSWAVE-STUDIO - the power timetable of a transmitter: by profiles, with the level asked now and the week.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import type { Session } from "../api/accounts";
import type { NodeState } from "../api/client";
import { fetchPower, savePower, type PowerProgramme, type PowerSlot, type PowerStatus } from "../api/power";
import { PanelHelp } from "../help/PanelHelp";
import type { Language } from "../locales/index";
import { hiddenPower, newSlot, overMaximum, twoSlots } from "../rds/powerShape";
import { atLeast, loadPowerProfile, PROFILES, savePowerProfile, type Profile } from "../rds/profile";
import { Panel } from "../ui/components/Panel";
import { powerText } from "./powerText";
import { RowList, type Field, type ListTexts, type Row } from "./RowList";

const clock = (at: number, language: Language): string => new Intl.DateTimeFormat(language, { dateStyle: "medium", timeStyle: "short" }).format(at);
// 4 January 2026 is a Sunday.
const weekdays = (language: Language): string[] =>
  Array.from({ length: 7 }, (_, day) => new Intl.DateTimeFormat(language === "pt" ? "pt-PT" : language, { weekday: "short", timeZone: "UTC" }).format(Date.UTC(2026, 0, 4 + day)));

export function PowerSchedule({ language, nodes, session, token }: { language: Language; nodes: NodeState[]; session: Session | null; token: string | null }) {
  const t = powerText(language);
  const user = session?.name ?? "";
  const editor = session !== null && (session.role === "admin" || session.role === "technician") ? session.token : null;
  const readWith = session?.token ?? token ?? "";
  const [profile, setProfile] = useState<Profile>(() => loadPowerProfile(user));
  const [node, setNode] = useState("");
  const [status, setStatus] = useState<PowerStatus | null>(null);
  const [draft, setDraft] = useState<PowerProgramme | null>(null);
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState(false);
  const shows = (needed: Profile) => atLeast(profile, needed);
  const days = weekdays(language);
  const texts: ListTexts = { add: t("add"), remove: t("remove"), up: t("up"), keep: "", yes: "", no: "", weekdays: days };

  const receive = (next: PowerStatus) => {
    setStatus(next);
    setDraft(next.programme);
    setFailed(false);
  };
  const fail = () => setFailed(true);
  const choose = (chosen: string) => {
    setNode(chosen);
    setStatus(null);
    setDraft(null);
    setSaved(false);
    setFailed(false);
    if (chosen !== "") void fetchPower(chosen, readWith).then(receive, fail);
  };
  const change = (more: Partial<PowerProgramme>) => {
    setDraft((old) => (old === null ? old : { ...old, ...more }));
    setSaved(false);
  };
  const watts = (label: string, value: number, set: (value: number) => void) => (
    <label>
      {label}
      <input type="number" min={0} max={100000} step={1} value={value} onChange={(event) => set(Number(event.target.value))} />
    </label>
  );

  const field = (key: "enabled" | "from" | "to" | "days" | "date_from" | "date_to" | "priority", kind: Field["kind"]): Field => ({ key, kind, label: t(key) });
  const fields: Field[] = [
    field("enabled", "check"),
    field("from", "time"),
    field("to", "time"),
    { key: "power_w", kind: "number", label: t("power") },
    field("days", "days"),
    ...(shows("advanced") ? [field("date_from", "date"), field("date_to", "date"), field("priority", "number")] : []),
  ];

  const basicSlot = (slot: PowerSlot, index: number, programme: PowerProgramme) => {
    const set = (more: Partial<PowerSlot>) => {
      const slots = [...programme.slots];
      const pair = twoSlots(programme);
      pair[index] = { ...slot, ...more };
      slots.splice(0, 2, ...pair);
      change({ slots });
    };
    return (
      <fieldset key={index} className="nx-power-slot">
        <legend>{t("slot")} {index + 1}</legend>
        <label>{t("from")}<input type="time" value={slot.from} onChange={(event) => set({ from: event.target.value })} /></label>
        <label>{t("to")}<input type="time" value={slot.to} onChange={(event) => set({ to: event.target.value })} /></label>
        {watts(t("power"), slot.power_w, (power_w) => set({ power_w }))}
      </fieldset>
    );
  };

  return (
    <Panel id="power" title={t("title")}>
      <PanelHelp topic="power" language={language} />
      <div className="nx-rds-live nx-power">
      <p className="nx-rds-hint">{t("simulated")}</p>
      <fieldset className="nx-rds-profile">
        <legend>{t("profile")}</legend>
        {PROFILES.map((name) => (
          <label key={name} className="nx-check">
            <input type="radio" name="power-profile" checked={profile === name} onChange={() => { setProfile(name); savePowerProfile(user, name); }} />
            {t(name)}
          </label>
        ))}
      </fieldset>
      <label>
        {t("node")}
        <select value={node} onChange={(event) => choose(event.target.value)}>
          <option value="">{t("choose")}</option>
          {nodes.map((entry) => <option key={entry.node_id} value={entry.node_id}>{entry.node_id}</option>)}
        </select>
      </label>
      {failed ? <p role="alert">{t("failed")}</p> : null}
      {draft === null || status === null ? null : (
        <>
          <div className="nx-rds-status" role="group" aria-label={t("level")}>
            <p><strong>{t("level")}:</strong> {status.level_w === null ? "-" : `${status.level_w} W`}{status.reason === null ? "" : ` (${t(status.reason === "slot" ? "byslot" : status.reason)})`}</p>
            {status.next === null ? null : <p><strong>{t("next")}:</strong> {clock(status.next.at_ms, language)} - {status.next.power_w} W</p>}
            {status.clock_ok ? null : <p role="alert">{t("clockOff")}</p>}
            <button type="button" onClick={() => void fetchPower(node, readWith).then(setStatus, fail)}>{t("refresh")}</button>
          </div>
          {editor === null ? <p role="note">{t("readOnly")}</p> : null}
          {hiddenPower(draft, profile) > 0 ? <p role="note">{hiddenPower(draft, profile)} {t("hidden")}</p> : null}
          <fieldset disabled={editor === null} className="nx-power-form">
            <label className="nx-check">
              <input type="checkbox" checked={draft.enabled} onChange={(event) => change({ enabled: event.target.checked })} />
              {t("on")}
            </label>
            {watts(t("max"), draft.max_w, (max_w) => change({ max_w }))}
            {watts(t("usual"), draft.default_w, (default_w) => change({ default_w }))}
            {shows("intermediate") ? (
              <RowList
                title={t("slot")}
                fields={fields}
                rows={draft.slots as unknown as Row[]}
                change={(rows) => change({ slots: rows as unknown as PowerSlot[] })}
                texts={texts}
                make={() => ({ ...newSlot("08:00", "20:00", draft.default_w) })}
              />
            ) : (
              twoSlots(draft).map((slot, index) => basicSlot(slot, index, draft))
            )}
            {shows("complete") ? (
              <label>
                {t("ramp")}
                <input type="number" min={0} max={600} value={draft.ramp_s} onChange={(event) => change({ ramp_s: Number(event.target.value) })} />
              </label>
            ) : null}
            {shows("advanced") ? (
              <fieldset>
                <legend>{t("byHand")}</legend>
                <label>
                  {t("byHand")}
                  <input
                    type="datetime-local"
                    onChange={(event) => {
                      const until = new Date(event.target.value).getTime();
                      if (Number.isFinite(until)) change({ override: { power_w: draft.override?.power_w ?? draft.default_w, until_ms: until } });
                    }}
                  />
                </label>
                {draft.override === null ? null : (
                  <>
                    {watts(t("power"), draft.override.power_w, (power_w) => change({ override: { power_w, until_ms: draft.override?.until_ms ?? 0 } }))}
                    <p>{clock(draft.override.until_ms, language)}</p>
                    <button type="button" onClick={() => change({ override: null })}>{t("clear")}</button>
                  </>
                )}
              </fieldset>
            ) : null}
            {overMaximum(draft) ? <p role="alert">{t("over")}</p> : null}
            <button
              type="button"
              disabled={editor === null || overMaximum(draft)}
              onClick={() => editor !== null && void savePower(node, draft, editor).then((next) => { receive(next); setSaved(true); }, fail)}
            >
              {t("save")}
            </button>
            {saved ? <p role="status">{t("saved")}</p> : null}
          </fieldset>
          <div className="nx-week" role="group" aria-label={t("week")}>
            {days.map((name, day) => (
              <div key={day}>
                <strong>{name}</strong>
                {draft.slots.filter((slot) => slot.enabled && (slot.days.length === 0 || slot.days.includes(day))).map((slot, index) => (
                  <span key={index}>{slot.from}-{slot.to} {slot.power_w} W</span>
                ))}
              </div>
            ))}
          </div>
          {status.changes.length === 0 ? null : (
            <details>
              <summary>{t("changes")}</summary>
              <ul>{status.changes.slice(0, 10).map((entry) => <li key={entry.at_ms}>{clock(entry.at_ms, language)} - {entry.power_w} W</li>)}</ul>
            </details>
          )}
        </>
      )}
      </div>
    </Panel>
  );
}
