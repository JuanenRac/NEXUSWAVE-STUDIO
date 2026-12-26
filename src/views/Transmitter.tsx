// NEXUSWAVE-STUDIO - the transmitter node: what it reports, what holds its power at zero, a setpoint by hand with the answer
// of the node, and what has to be enabled on it. Nothing here switches RF on.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import type { Session } from "../api/accounts";
import type { NodeState } from "../api/client";
import { fetchCommands, type Command } from "../api/commands";
import { fetchHistory } from "../api/history";
import { canOrder, sendPower, type Limited, type PowerStatus } from "../api/power";
import { refreshInterval } from "../config";
import { PanelHelp } from "../help/PanelHelp";
import type { Language } from "../locales/index";
import { Panel } from "../ui/components/Panel";
import { HISTORY_TEXTS, metricName } from "./historyText";
import { HOLD_TEXT, holdNow, latestFigures, limitedText, orderText, OTHER_METRICS, powerFailure } from "./transmitterFormat";
import { transmitterText } from "./transmitterText";
import { Tile } from "./Tile";
import type { IconName } from "../visual/Icon";
import { ratio } from "../visual/model";
import { Lamp, Ring } from "../visual/parts";
import { FmDial } from "../visual/FmDial";
import { Locked } from "../visual/Locked";
import { NodePick } from "../visual/NodePick";
import type { Power } from "../usePower";
import { useSimulatedSource } from "../simulated";

/** The history gives the figures the report does not carry; older points are not of now. */
const RECENT_MS = 120_000;
const SETUP = [
  ["set power_control 1", "hintPower"],
  ["set max_power_w 300", "hintMax"],
  ["reboot", null],
] as const;
const AFTER = [
  ["sim normal", "hintSim"],
  ["mqtt readings 2000", "hintReadings"],
] as const;
const DASH = "\u2014";

interface Props {
  language: Language;
  nodes: NodeState[];
  session: Session | null;
  token: string | null;
  power: Power;
  active: boolean;
}

export function Transmitter({ language, nodes, session, token, power, active }: Props) {
  const t = transmitterText(language);
  const editor = session !== null && (session.role === "admin" || session.role === "technician") ? session.token : null;
  const readWith = session?.token ?? token;
  const { node, status } = power;
  const [figures, setFigures] = useState<Partial<Record<string, number>>>({});
  const [watts, setWatts] = useState("10");
  const [confirmed, setConfirmed] = useState(false);
  const [order, setOrder] = useState<Command | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [limited, setLimited] = useState<Limited | null>(null);

  useEffect(() => {
    setFigures({});
    setOrder(null);
    setProblem(null);
    setLimited(null);
    setConfirmed(false);
  }, [node]);

  useEffect(() => {
    if (!active || node === "") return;
    let current = true;
    const load = () =>
      void fetchHistory(node, RECENT_MS, fetch, readWith).then(
        (data) => current && setFigures(latestFigures(data)),
        // A server with the history off: the figures of the report are still shown.
        () => current && setFigures({}),
      );
    load();
    const timer = setInterval(load, refreshInterval());
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [node, readWith, active]);

  const waiting = order !== null && (order.status === "sent" || order.status === "acknowledged");
  useEffect(() => {
    if (!waiting || editor === null) return;
    let current = true;
    const timer = setInterval(() => {
      void fetchCommands(editor).then(
        (list) => {
          const found = list.find((item) => item.request_id === order.request_id);
          if (!current || found === undefined) return;
          setOrder(found);
          if (found.status === "done") power.reload();
        },
        () => undefined,
      );
    }, 1000);
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [waiting, order?.request_id, editor]);

  const send = () => {
    if (editor === null) return;
    setProblem(null);
    setOrder(null);
    setLimited(null);
    setConfirmed(false);
    void sendPower(node, Number(watts), editor).then((sent) => {
      setOrder(sent);
      setLimited(sent.limited ?? null);
    }, (failure: unknown) => setProblem(powerFailure(failure, t)));
  };

  const report = status?.node ?? null;
  useSimulatedSource(report?.simulated === true);
  const hold = status === null ? null : holdNow(status);
  const timetable = status !== null && status.programme.enabled && status.programme.send === true;
  const valid = watts.trim() !== "" && Number.isFinite(Number(watts)) && Number(watts) >= 0 && Number(watts) <= 100_000;
  const inWatts = (value: number | null | undefined): string => (value === null || value === undefined ? DASH : `${value} W`);
  const tile = (icon: IconName, name: string, value: string, level?: "ok" | "warn") => (
    <Tile icon={icon} label={name} value={value} level={level} />
  );

  const commands = (list: readonly (readonly [string, "hintPower" | "hintMax" | "hintSim" | "hintReadings" | null])[]) => (
    <ul className="nx-setup">
      {list.map(([command, hint]) => (
        <li key={command}><code>{command}</code>{hint === null ? null : <span>{t(hint)}</span>}</li>
      ))}
    </ul>
  );

  const readings = (current: PowerStatus) => {
    if (!canOrder(current)) return <p role="alert">{t("oldServer")}</p>;
    if (report === null) return <p className="nx-empty" data-testid="no-report">{t("noReport")}</p>;
    return (
      <>
        {report.stale ? <p role="alert">{t("stale")}</p> : null}
        <FmDial label={t("frequency")} needle={figures.frequency_mhz} />
        <div className="nx-rings">
          <Ring share={ratio(report.power_w, report.max_w)} value={inWatts(report.power_w)} label={t("output")} tone={report.fault ? "error" : "ok"} />
          <Ring share={ratio(report.setpoint_w, report.max_w)} value={inWatts(report.setpoint_w)} label={t("setpoint")} />
          <div className="nx-lamps">
            <Lamp tone={report.interlock_open ? "warn" : "ok"} icon="lock">{t("interlock")}: {t(report.interlock_open ? "open" : "closed")}</Lamp>
            <Lamp tone={report.muted ? "warn" : "ok"} icon={report.muted ? "mute" : "speaker"}>{t("silence")}: {t(report.muted ? "muted" : "unmuted")}</Lamp>
            <Lamp tone={report.fault ? "error" : "ok"} icon={report.fault ? "critical" : "ok"}>{t("fault")}: {t(report.fault ? "faultYes" : "faultNo")}</Lamp>
          </div>
        </div>
        <div className="nx-tiles" data-testid="transmitter-readings">
          {tile("power", t("output"), inWatts(report.power_w))}
          {tile("profile", t("setpoint"), inWatts(report.setpoint_w))}
          {tile("shield", t("nodeMax"), report.max_w ? `${report.max_w} W` : t("notSet"), report.max_w ? undefined : "warn")}
          {tile("wave", t("frequency"), figures.frequency_mhz === undefined ? DASH : `${figures.frequency_mhz} MHz`)}
          {tile("lock", t("interlock"), t(report.interlock_open ? "open" : "closed"), report.interlock_open ? "warn" : "ok")}
          {tile("mute", t("silence"), t(report.muted ? "muted" : "unmuted"), report.muted ? "warn" : "ok")}
          {tile("warn", t("fault"), t(report.fault ? "faultYes" : "faultNo"), report.fault ? "warn" : "ok")}
        </div>
        {OTHER_METRICS.every((metric) => figures[metric] === undefined) ? null : (
          <>
            <h3>{t("other")}</h3>
            <dl>
              {OTHER_METRICS.filter((metric) => figures[metric] !== undefined).map((metric) => (
                <div key={metric}><dt>{metricName(HISTORY_TEXTS[language], metric)}</dt><dd>{figures[metric]}</dd></div>
              ))}
            </dl>
          </>
        )}
        <p className="nx-rds-hint">{t("reported")}: {new Date(report.reported_ms).toLocaleString(language)}</p>
      </>
    );
  };

  return (
    <Panel id="transmitter" title={t("title")}>
      <PanelHelp topic="transmitter" language={language} />
      <p role="note">{t("noRf")}</p>
      <NodePick nodes={nodes} value={node} onChange={power.choose} />
      <label className="nx-node-choice">
        {t("title")}
        <select value={node} onChange={(event) => power.choose(event.target.value)}>
          <option value="">{DASH}</option>
          {nodes.map((entry) => <option key={entry.node_id} value={entry.node_id}>{entry.node_id}</option>)}
        </select>
      </label>
      {power.failed ? <p role="alert">{t("errOther")}</p> : null}
      {hold === null ? null : (
        <p className="nx-hold" role="alert"><strong>{t("held")}:</strong> {t(HOLD_TEXT[hold])}</p>
      )}
      {status?.limited ? <p className="nx-hold" role="alert">{limitedText(status.limited, t)}</p> : null}
      {status === null ? null : readings(status)}
      <details className="nx-setup-box" open={status !== null && report === null}>
        <summary>{t("setup")}</summary>
        <p>{t("setupHow")}</p>
        {commands(SETUP)}
        <p>{t("setupAfter")}</p>
        {commands(AFTER)}
      </details>
      {status === null || !canOrder(status) ? null : editor === null ? <Locked>{t("signIn")}</Locked> : (
        <fieldset data-danger="true">
          <legend>{t("byHand")}</legend>
          {timetable ? <p role="note">{t("byTimetable")}</p> : null}
          <label>
            {t("watts")}
            <input type="number" min={0} max={100000} step={1} value={watts} disabled={timetable}
              onChange={(event) => { setWatts(event.target.value); setConfirmed(false); }} />
          </label>
          <label className="nx-check">
            <input type="checkbox" checked={confirmed} disabled={timetable} onChange={(event) => setConfirmed(event.target.checked)} />
            {t("confirm")}
          </label>
          <button type="button" disabled={timetable || !confirmed || !valid} onClick={send}>{t("send")}</button>
          {problem === null ? null : <p role="alert">{problem}</p>}
          {limited === null ? null : <p role="alert">{limitedText(limited, t)}</p>}
          {order === null ? null : <p role="status"><strong>{t("reply")}:</strong> {orderText(order.status, order.reason, t)}</p>}
        </fieldset>
      )}
    </Panel>
  );
}
