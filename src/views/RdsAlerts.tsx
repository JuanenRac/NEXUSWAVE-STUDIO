// NEXUSWAVE-STUDIO - traffic messages and emergency warnings in the RDS editor: their settings, the server switches and the
// start of a test or an alarm, which needs a confirmation. No receiver has been tried.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import type { Session } from "../api/accounts";
import { sendRds } from "../api/commands";
import { saveAlerts, type Alerts } from "../api/warnings";
import type { Language } from "../locales/index";
import { TMC_GAPS, withAlarm, type AlarmState } from "../rds/alerts";
import { alertFailure, alertText, type AlertTextKey } from "../rds/alertText";
import type { Form, Key } from "../rds/config";
import { orderFailure } from "./operationFormat";
import { OPERATION_TEXTS } from "./operationText";

interface FieldsProps {
  language: Language;
  form: Form;
  set: (key: Key, value: string) => void;
  change: (next: Partial<Form>) => void;
}

const lines = (value: string): string[] => value.split("\n");

export function RdsAlertFields({ language, form, set, change }: FieldsProps) {
  const t = alertText(language);
  const f = form.fields;
  const input = (key: Key, label: AlertTextKey, maxLength: number) => (
    <label>
      {t(label)}
      <input value={f[key]} maxLength={maxLength} spellCheck={false}
        onChange={(event) => set(key, key === "tmc_scope" || key === "ews_id" ? event.target.value.toUpperCase() : event.target.value)} />
    </label>
  );
  const flag = (key: Key, label: AlertTextKey) => (
    <label className="nx-check">
      <input type="checkbox" checked={f[key] === "1"} onChange={(event) => set(key, event.target.checked ? "1" : "0")} />
      {t(label)}
    </label>
  );
  // An empty line of the box is no message.
  const list = (name: "tmcMessages" | "ewsMessages") => (
    <label>
      {t(name)}
      <textarea rows={3} spellCheck={false} value={form[name].join("\n")}
        onChange={(event) => change({ [name]: event.target.value === "" ? [] : lines(event.target.value.toUpperCase()) })} />
    </label>
  );
  return (
    <>
      <fieldset>
        <legend>{t("tmcTitle")}</legend>
        <p role="note">{t("unverified")}</p>
        {flag("tmc", "tmcOn")}
        {f.tmc === "1" ? (
          <>
            {input("tmc_ltn", "ltn", 2)}
            {input("tmc_sid", "sid", 2)}
            {flag("tmc_afi", "afi")}
            {input("tmc_scope", "scope", 4)}
            <label>
              {t("gap")}
              <select value={f.tmc_gap} onChange={(event) => set("tmc_gap", event.target.value)}>
                {TMC_GAPS.map((gap) => <option key={gap} value={gap}>{gap}</option>)}
              </select>
            </label>
            {input("tmc_repeat", "repeat", 1)}
            {input("tmc_provider", "provider", 8)}
            {list("tmcMessages")}
          </>
        ) : null}
      </fieldset>
      <fieldset>
        <legend>{t("ewsTitle")}</legend>
        <p role="note">{t("unverified")}</p>
        {flag("ews", "ewsOn")}
        {f.ews === "1" ? (
          <>
            {input("ews_id", "ewsId", 3)}
            {input("ews_max_min", "maxMin", 4)}
            {list("ewsMessages")}
          </>
        ) : null}
      </fieldset>
    </>
  );
}

/** The two server switches; only an administrator changes them. */
export function RdsAlertSwitches({ language, alerts, session, onChange }: { language: Language; alerts: Alerts | null; session: Session | null; onChange: () => void }) {
  const t = alertText(language);
  const [failed, setFailed] = useState(false);
  if (alerts === null) return null;
  const admin = session !== null && session.role === "admin" ? session.token : null;
  const save = (change: { tmc?: boolean; ews?: boolean; operator_start?: boolean }) => {
    if (admin === null) return;
    setFailed(false);
    void saveAlerts(change, admin).then(onChange, () => setFailed(true));
  };
  return (
    <fieldset>
      <legend>{t("server")}</legend>
      {(["tmc", "ews"] as const).map((key) => (
        <label key={key} className="nx-check">
          <input type="checkbox" checked={alerts[key]} disabled={admin === null} onChange={(event) => save({ [key]: event.target.checked })} />
          {t(key === "tmc" ? "allowTmc" : "allowEws")}
        </label>
      ))}
      {alerts.operator_start === undefined ? null : (
        <label className="nx-check">
          <input type="checkbox" checked={alerts.operator_start} disabled={admin === null} onChange={(event) => save({ operator_start: event.target.checked })} />
          {t("allowOperator")}
        </label>
      )}
      {failed ? <p role="alert">{t("notSaved")}</p> : null}
    </fieldset>
  );
}

/** Starting a test or an alarm with the settings of the form: an administrator or a technician (an operator when the server allows it), after ticking the box. */
export function RdsWarningStart({ language, session, nodeId, settings, ready, operatorStart, onChange }: {
  language: Language;
  session: Session;
  nodeId: string;
  settings: string;
  ready: boolean;
  operatorStart: boolean;
  onChange: () => void;
}) {
  const t = alertText(language);
  const [confirmed, setConfirmed] = useState(false);
  const [problem, setProblem] = useState<unknown>(null);
  if (session.role !== "admin" && session.role !== "technician" && !(operatorStart && session.role === "operator")) return null;
  const start = (state: AlarmState) => {
    setConfirmed(false);
    setProblem(null);
    void sendRds(nodeId, withAlarm(settings, state), session.token, fetch, true).then(onChange, (failure: unknown) => setProblem(failure));
  };
  return (
    <fieldset className="nx-warning-start">
      <legend>{t("ewsTitle")}</legend>
      <label className="nx-check">
        <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
        {t("confirm")}
      </label>
      <button type="button" disabled={!ready || !confirmed} onClick={() => start("test")}>{t("startTest")}</button>{" "}
      <button type="button" disabled={!ready || !confirmed} onClick={() => start("alarm")}>{t("startAlarm")}</button>
      {problem === null ? null : <p role="alert">{alertFailure(problem, language) ?? orderFailure(problem, OPERATION_TEXTS[language])}</p>}
    </fieldset>
  );
}
