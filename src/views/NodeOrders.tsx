// NEXUSWAVE-STUDIO - orders to nodes and how they ended. Starting a transmitter is not offered: RF is never switched on here.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import type { Session } from "../api/accounts";
import type { NodeState } from "../api/client";
import { fetchCommands, ordersFor, sendOrder, type Command, type Order } from "../api/commands";
import { refreshInterval } from "../config";
import { PanelHelp } from "../help/PanelHelp";
import { Locked } from "../visual/Locked";
import type { Language } from "../locales/index";
import { Panel } from "../ui/components/Panel";
import { NAME_TEXT, orderFailure, STATUS_TEXT } from "./operationFormat";
import { OPERATION_TEXTS } from "./operationText";
import { Icon, type IconName } from "../visual/Icon";
import { NodePick } from "../visual/NodePick";

export const ORDERS_SHOWN = 20;

const orderIcon = (name: string): IconName => (name === "identify" ? "blink" : name === "restart" ? "restart" : name === "rds.apply" ? "rds" : "tx");

export function NodeOrders({ nodes, session, language }: { nodes: NodeState[]; session: Session | null; language: Language }) {
  const t = OPERATION_TEXTS[language];
  const operator = session !== null && session.role !== "observer" ? session : null;
  const token = operator?.token ?? null;
  const [commands, setCommands] = useState<Command[]>([]);
  const [chosen, setChosen] = useState("");
  const [picked, setOrder] = useState<Order>("identify");
  const offered = operator === null ? [] : ordersFor(operator.role);
  // Another account may sign in while an order it is not offered is selected.
  const order: Order = offered.includes(picked) ? picked : "identify";
  const [confirmed, setConfirmed] = useState(false);
  const [problem, setProblem] = useState<unknown>(null);
  // Counts the orders sent from here, so that the list is read again at once.
  const [sent, setSent] = useState(0);
  const nodeId = nodes.some((node) => node.node_id === chosen) ? chosen : (nodes[0]?.node_id ?? "");
  // Identifying only blinks: it needs no confirmation.
  const needsConfirmation = order !== "identify";

  useEffect(() => {
    let active = true;
    if (token === null) {
      setCommands([]);
      setProblem(null);
      return;
    }
    const load = () => {
      void fetchCommands(token).then((list) => active && setCommands(list), () => active && setCommands([]));
    };
    load();
    const timer = setInterval(load, refreshInterval());
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [token, sent]);

  const send = () => {
    if (token === null) return;
    setProblem(null);
    setConfirmed(false);
    void sendOrder(nodeId, order, token).then(() => setSent((count) => count + 1), (failure: unknown) => setProblem(failure));
  };

  const form = () => {
    if (operator === null) return <Locked>{t.signIn}</Locked>;
    return (
      <>
        {nodes.length === 0 ? <p>{t.noNodes}</p> : (
          <fieldset data-danger={needsConfirmation ? "true" : undefined}>
            <NodePick nodes={nodes} value={nodeId} onChange={(node) => { setChosen(node); setConfirmed(false); }} />
            <div className="nx-orderpick">
              {offered.map((name) => (
                <button key={name} type="button" aria-pressed={name === order} onClick={() => { setOrder(name); setConfirmed(false); }}>
                  <Icon name={orderIcon(name)} size={30} />{t[NAME_TEXT[name]]}
                </button>
              ))}
            </div>
            <label>
              {t.node}
              <select value={nodeId} onChange={(event) => { setChosen(event.target.value); setConfirmed(false); }}>
                {nodes.map((node) => <option key={node.node_id} value={node.node_id}>{node.node_id}</option>)}
              </select>
            </label>
            <label>
              {t.order}
              <select value={order} onChange={(event) => { setOrder(event.target.value as Order); setConfirmed(false); }}>
                {offered.map((name) => <option key={name} value={name}>{t[NAME_TEXT[name]]}</option>)}
              </select>
            </label>
            {needsConfirmation ? (
              <label>
                <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
                {t.confirm}
              </label>
            ) : null}
            <button type="button" disabled={needsConfirmation && !confirmed} onClick={send}>{t.send}</button>
          </fieldset>
        )}
        <h3>{t.latest}</h3>
        {commands.length === 0 ? <p>{t.noOrders}</p> : (
          <ul className="nx-events">
            {commands.slice(0, ORDERS_SHOWN).map((command) => (
              <li key={command.request_id} className="nx-event" data-tone={command.status === "done" ? "ok" : command.status === "sent" || command.status === "acknowledged" ? undefined : "warn"}>
                <Icon name={orderIcon(command.name)} size={22} />
                <strong>{t[NAME_TEXT[command.name]]}</strong>
                <span>{command.node_id} - {t[STATUS_TEXT[command.status]]} - {command.actor}{command.reason === undefined ? "" : ` (${command.reason})`}</span>
                <span className="nx-event-time">{new Date(command.sent_ms).toLocaleString(language)}</span>
              </li>
            ))}
          </ul>
        )}
      </>
    );
  };

  return (
    <Panel id="orders" title={t.orders}>
      <PanelHelp topic="orders" language={language} />
      <p role="note">{t.neverStarts}</p>
      {problem === null ? null : <p role="alert">{orderFailure(problem, t)}</p>}
      {form()}
    </Panel>
  );
}
