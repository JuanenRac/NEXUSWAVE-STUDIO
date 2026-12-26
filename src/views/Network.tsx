// NEXUSWAVE-STUDIO - the network readings of the nodes, and the warning of one path down with its switch.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import type { Session } from "../api/accounts";
import { ApiError } from "../api/client";
import { fetchNetwork, NETWORK_METRICS, savePathAlarm, type Network as Data, type NetworkMetric, type NetworkNode } from "../api/network";
import { refreshInterval } from "../config";
import { PanelHelp } from "../help/PanelHelp";
import type { Language } from "../locales/index";
import { Panel } from "../ui/components/Panel";
import { NETWORK_TEXTS, type NetworkTexts } from "./networkText";
import { PathMap } from "../visual/PathMap";
import { VISUAL_TEXTS } from "../visual/text";
import { useSimulatedSource } from "../simulated";

/** A figure that is not there does not apply: a dash, never a zero. */
export function metricText(node: NetworkNode, metric: NetworkMetric, texts: NetworkTexts): string {
  const value = node.metrics[metric];
  if (value === undefined) return "\u2014";
  if (metric === "path_a_up" || metric === "path_b_up") return value === 0 ? texts.down : texts.up;
  return String(Math.round(value * 100) / 100);
}

export function Network({ active, token, session, language }: { active: boolean; token: string | null; session: Session | null; language: Language }) {
  const t = NETWORK_TEXTS[language];
  const v = VISUAL_TEXTS[language];
  const editor = session !== null && (session.role === "admin" || session.role === "technician") ? session : null;
  const [data, setData] = useState<Data | null>(null);
  const [problem, setProblem] = useState<"noService" | "failed" | null>(null);

  useEffect(() => {
    if (!active) return;
    let current = true;
    const load = () =>
      void fetchNetwork(token).then(
        (found) => {
          if (!current) return;
          setData(found);
          setProblem(null);
        },
        (failure: unknown) => {
          if (!current) return;
          setData(null);
          // A server from before these readings has no such route.
          setProblem(failure instanceof ApiError && failure.status === 404 ? "noService" : "failed");
        },
      );
    load();
    const timer = setInterval(load, refreshInterval());
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [active, token]);

  useSimulatedSource(data?.nodes.some((node) => node.simulated) === true);
  return (
    <Panel id="network" title={t.title}>
      <PanelHelp topic="network" language={language} />
      {problem !== null ? <p role="alert">{t[problem]}</p> : data === null ? <p className="nx-empty">{"\u2026"}</p> : (
        <>
          <p>
            <label>
              <input type="checkbox" name="path_alarm" checked={data.path_alarm} disabled={editor === null}
                onChange={(event) => editor !== null && void savePathAlarm(event.target.checked, editor.token).then(setData, () => setProblem("failed"))} /> {t.alarm}
            </label>
          </p>
          {data.nodes.some((node) => node.path_down) ? <p role="alert">{t.pathDown}</p> : null}
          {data.nodes.length === 0 ? <p className="nx-empty">{t.none}</p> : (
            <>
              <PathMap nodes={data.nodes} texts={t} source={v.input} />
              <details>
                <summary>{v.tableView}</summary>
            <div className="nx-table nx-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">{t.node}</th>
                    {NETWORK_METRICS.map((metric) => <th key={metric} scope="col">{t[metric]}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {data.nodes.map((node) => (
                    <tr key={node.node_id}>
                      <th scope="row">{node.node_id}</th>
                      {NETWORK_METRICS.map((metric) => <td key={metric}>{metricText(node, metric, t)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
              </details>
            </>
          )}
        </>
      )}
    </Panel>
  );
}
