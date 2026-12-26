// NEXUSWAVE-STUDIO - the power timetable of a transmitter: by profiles, with the level asked now and the week.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import type { Session } from "../api/accounts";
import type { NodeState } from "../api/client";
import { canOrder, savePower, type PowerProgramme, type PowerSlot } from "../api/power";
import { PanelHelp } from "../help/PanelHelp";
import type { Language } from "../locales/index";
import { hiddenPower, newSlot, overMaximum, twoSlots } from "../rds/powerShape";
import { atLeast, loadPowerProfile, PROFILES, savePowerProfile, type Profile } from "../rds/profile";
import { Panel } from "../ui/components/Panel";
import { powerText } from "./powerText";
import { HOLD_TEXT, isHold, orderText, limitedText } from "./transmitterFormat";
import { transmitterText } from "./transmitterText";
import type { Power } from "../usePower";
import { RowList, type Field, type ListTexts, type Row } from "./RowList";
import { Icon } from "../visual/Icon";
import { Week } from "../visual/Week";

const clock = (at: number, language: Language): string => new Intl.DateTimeFormat(language, { dateStyle: "medium", timeStyle: "short" }).format(at);
// 4 January 2026 is a Sunday.
const weekdays = (language: Language): string[] =>
  Array.from({ length: 7 }, (_, day) => new Intl.DateTimeFormat(language === "pt" ? "pt-PT" : language, { weekday: "short", timeZone: "UTC" }).format(Date.UTC(2026, 0, 4 + day)));

export function PowerSchedule({ language, nodes, session, power }: { language: Language; nodes: NodeState[]; session: Session | null; power: Power }) {
  const t = powerText(language);
  const tx = transmitterText(language);
  const { node, status } = power;
  const user = session?.name ?? "";
  const editor = session !== null && (session.role === "admin" || session.role === "technician") ? session.token : null;
  const [profile, setProfile] = useState<Profile>(() => loadPowerProfile(user));
  const [draft, setDraft] = useState<PowerProgramme | null>(null);
  const [saved, setSaved] = useState(false);
  const shows = (needed: Profile) => atLeast(profile, needed);
  const days = weekdays(language);
  const texts: ListTexts = { add: t("add"), remove: t("remove"), up: t("up"), keep: "", yes: "", no: "", weekdays: days };

  useEffect(() => {
    setDraft(null);
    setSaved(false);
  }, [node]);
  // The first answer for a node fills the form; later ones only refresh what is shown, so nothing typed is lost.
  useEffect(() => {
    if (status !== null) setDraft((old) => old ?? status.programme);
  }, [status]);
  const reasonName = (reason: NonNullable<NonNullable<typeof status>["reason"]>): string =>
    isHold(reason) ? tx(HOLD_TEXT[reason]) : t(reason === "slot" ? "byslot" : reason);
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
      <label className="nx-node-choice">
        {t("node")}
        <select value={node} onChange={(event) => power.choose(event.target.value)}>
          <option value="">{t("choose")}</option>
          {nodes.map((entry) => <option key={entry.node_id} value={entry.node_id}>{entry.node_id}</option>)}
        </select>
      </label>
      {power.failed ? <p role="alert">{t("failed")}</p> : null}
      {draft === null || status === null ? null : (
        <>
          <div className="nx-rds-status" role="group" aria-label={t("level")}>
            <p><strong>{t("level")}:</strong> {status.level_w === null ? "-" : `${status.level_w} W`}{status.reason === null ? "" : ` (${reasonName(status.reason)})`}</p>
            {status.next === null ? null : <p><strong>{t("next")}:</strong> {clock(status.next.at_ms, language)} - {status.next.power_w} W</p>}
            {status.clock_ok ? null : <p role="alert">{t("clockOff")}</p>}
            {status.limited ? <p role="alert">{limitedText(status.limited, tx)}</p> : null}
            {!status.order ? null : <p><strong>{tx("lastOrder")}:</strong> {status.order.power_w} W - {orderText(status.order.status, status.order.reason, tx)}</p>}
            <button type="button" onClick={power.reload}>{t("refresh")}</button>
          </div>
          {editor === null ? <p role="note">{t("readOnly")}</p> : null}
          {hiddenPower(draft, profile) > 0 ? <p role="note">{hiddenPower(draft, profile)} {t("hidden")}</p> : null}
          <fieldset disabled={editor === null} className="nx-power-form">
            <label className="nx-check">
              <input type="checkbox" checked={draft.enabled} onChange={(event) => change({ enabled: event.target.checked })} />
              {t("on")}
            </label>
            {canOrder(status) ? (
              <>
                <label className="nx-check">
                  <input type="checkbox" checked={draft.send === true} onChange={(event) => change({ send: event.target.checked })} />
                  {tx("sendOn")}
                </label>
                <label className="nx-check">
                  <input type="checkbox" checked={draft.mute === true} onChange={(event) => change({ mute: event.target.checked })} />
                  {tx("muteOn")}
                </label>
                <p className="nx-rds-hint">{tx("sendHint")}</p>
              </>
            ) : null}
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
              onClick={() => editor !== null && void savePower(node, draft, editor).then((next) => { power.receive(next); setDraft(next.programme); setSaved(true); }, power.fail)}
            >
              {t("save")}
            </button>
            {saved ? <p role="status">{t("saved")}</p> : null}
          </fieldset>
          <Week label={t("week")} days={days.map((name, day) => ({
            name,
            slots: draft.slots.filter((slot) => slot.enabled && (slot.days.length === 0 || slot.days.includes(day)))
              .map((slot) => ({ from: slot.from, to: slot.to, key: `${slot.power_w} W`, text: `${slot.power_w} W` })),
          }))} />
          {status.changes.length === 0 ? null : (
            <details>
              <summary>{t("changes")}</summary>
              <ul className="nx-events">{status.changes.slice(0, 10).map((entry) => (
                <li key={entry.at_ms} className="nx-event">
                  <Icon name="power" size={22} />
                  <strong>{entry.power_w} W</strong>
                  {entry.reason === undefined ? null : <span>{reasonName(entry.reason)}</span>}
                  <span className="nx-event-time">{clock(entry.at_ms, language)}</span>
                </li>
              ))}</ul>
            </details>
          )}
        </>
      )}
      </div>
    </Panel>
  );
}
