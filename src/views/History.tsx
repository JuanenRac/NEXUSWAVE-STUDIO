// NEXUSWAVE-STUDIO - the history of the readings of a node, one chart per reading. It only reads.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState, type PointerEvent } from "react";
import { ApiError } from "../api/client";
import { fetchHistory, fetchHistoryIndex, type HistoryData, type HistoryIndex, type HistorySeries } from "../api/history";
import { refreshInterval } from "../config";
import { PanelHelp } from "../help/PanelHelp";
import { failureState, STATE_TEXT } from "../loadState";
import type { Language, Texts } from "../locales/index";
import { Panel } from "../ui/components/Panel";
import { HEIGHT, nearest, paths, rangeOf, shortNumber, summary, toCsv, WIDTH } from "./historyChart";
import { HISTORY_TEXTS, metricName, type HistoryTexts } from "./historyText";
import { Icon, type IconName } from "../visual/Icon";

export const SPANS = [
  { id: "15min", label: "15 min", ms: 900_000 },
  { id: "1h", label: "1 h", ms: 3_600_000 },
  { id: "6h", label: "6 h", ms: 21_600_000 },
  { id: "24h", label: "24 h", ms: 86_400_000 },
  { id: "7d", label: "7 d", ms: 604_800_000 },
  { id: "30d", label: "30 d", ms: 2_592_000_000 },
] as const;

const DASH = "\u2014";
const KIND_ICONS: Record<HistorySeries["kind"], IconName> = { mpx: "mpx", source: "source", processing: "processing", chain: "wave", transmitter: "tx" };

function Chart({ series, data, language, t }: { series: HistorySeries; data: HistoryData; language: Language; t: HistoryTexts }) {
  const [share, setShare] = useState<number | null>(null);
  const moment = (ms: number): string => new Date(ms).toLocaleString(language, { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const name = `${t[series.kind]}: ${metricName(t, series.metric)}`;
  const values = summary(series.points);
  const range = rangeOf(series.points);
  const drawn = paths(series.points, data.from_ms, data.to_ms, data.step_ms);
  const chosen = share === null ? null : nearest(series.points, share, data.from_ms, data.to_ms, data.step_ms);
  const point = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setShare(box.width > 0 ? (event.clientX - box.left) / box.width : null);
  };
  const figures = values === null ? DASH : `${t.lowest}: ${shortNumber(values.min)} · ${t.mean}: ${shortNumber(values.mean)} · ${t.highest}: ${shortNumber(values.max)} · ${t.last}: ${shortNumber(values.last)}`;
  return (
    <figure className="nx-chart" data-simulated={series.simulated || undefined} data-kind={series.kind}>
      <figcaption>
        <span className="nx-chart-name"><Icon name={KIND_ICONS[series.kind]} size={18} />{name}</span>
        <strong className="nx-chart-last">{values === null ? DASH : shortNumber(values.last)}</strong>
        {series.simulated ? <span className="nx-chip" data-state="sim">{t.simulated}</span> : null}
      </figcaption>
      <div className="nx-chart-plot">
        <span className="nx-chart-axis" aria-hidden="true"><span>{values === null ? "" : shortNumber(range.high)}</span><span>{values === null ? "" : shortNumber(range.low)}</span></span>
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" role="img" aria-label={`${name}. ${figures}`} onPointerMove={point} onPointerDown={point} onPointerLeave={() => setShare(null)}>
          <path className="nx-chart-grid" d={`M0 0H${WIDTH}M0 ${HEIGHT / 2}H${WIDTH}M0 ${HEIGHT}H${WIDTH}`} />
          <path className="nx-chart-band" d={drawn.band} />
          <path className="nx-chart-line" d={drawn.line} />
          {chosen === null ? null : <path className="nx-chart-cursor" d={`M${(share ?? 0) * WIDTH} 0V${HEIGHT}`} />}
        </svg>
      </div>
      <p className="nx-chart-times" aria-hidden="true"><span>{moment(data.from_ms)}</span><span>{moment(data.to_ms)}</span></p>
      <p className="nx-chart-figures">
        {chosen === null ? figures : `${moment(chosen.t_ms)}: ${shortNumber(chosen.mean)} (${shortNumber(chosen.min)} \u2013 ${shortNumber(chosen.max)})${chosen.simulated ? ` \u00b7 ${t.simulated}` : ""}`}
      </p>
    </figure>
  );
}

function download(data: HistoryData): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([toCsv(data)], { type: "text/csv" }));
  link.download = `history-${data.node_id}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

/** `active`: the area is the one shown; nothing is asked for otherwise. */
export function History({ active, token, language, texts }: { active: boolean; token: string | null; language: Language; texts: Texts }) {
  const t = HISTORY_TEXTS[language];
  const [index, setIndex] = useState<HistoryIndex | null>(null);
  const [data, setData] = useState<HistoryData | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [chosen, setChosen] = useState("");
  const [span, setSpan] = useState<(typeof SPANS)[number]["id"]>("1h");
  const node = index === null ? "" : index.nodes.includes(chosen) ? chosen : (index.nodes[0] ?? "");

  useEffect(() => {
    if (!active) return;
    let current = true;
    const load = async () => {
      try {
        const list = await fetchHistoryIndex(fetch, token);
        const name = list.nodes.includes(chosen) ? chosen : list.nodes[0];
        const ms = SPANS.find((item) => item.id === span)?.ms ?? 3_600_000;
        const found = name === undefined ? null : await fetchHistory(name, ms, fetch, token);
        if (!current) return;
        setIndex(list);
        setData(found);
        setProblem(null);
      } catch (failure) {
        if (!current) return;
        setData(null);
        setIndex(null);
        // A server from before the history has no such route.
        setProblem(failure instanceof ApiError && failure.status === 404 ? "none" : failureState(failure));
      }
    };
    void load();
    const timer = setInterval(() => void load(), Math.max(refreshInterval(), 10_000));
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [active, token, chosen, span]);

  const shown = data !== null && data.node_id === node ? data : null;
  let note: string | null = null;
  if (problem === "none") note = t.noService;
  else if (problem !== null) note = texts[STATE_TEXT[problem as keyof typeof STATE_TEXT]];
  else if (index !== null && index.retention_hours === 0) note = t.off;
  else if (index !== null && index.nodes.length === 0) note = t.empty;
  return (
    <Panel id="history" title={t.title}>
      <PanelHelp topic="history" language={language} />
      {note !== null ? <p className="nx-empty">{note}</p> : index === null ? <p className="nx-empty">{texts.loading}</p> : (
        <>
          <div className="nx-history-filters">
            <label>{t.node}
              <select data-testid="history-node" value={node} onChange={(event) => setChosen(event.target.value)}>
                {index.nodes.map((id) => <option key={id} value={id}>{id}</option>)}
              </select>
            </label>
            <label>{t.range}
              <select data-testid="history-span" value={span} onChange={(event) => setSpan(event.target.value as typeof span)}>
                {SPANS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
            <button type="button" disabled={shown === null} onClick={() => shown !== null && download(shown)}>{t.csv}</button>
          </div>
          <p className="nx-history-kept">{t.retention.replace("{hours}", String(index.retention_hours)).replace("{step}", String(index.step_s))}</p>
          {shown === null ? <p className="nx-empty">{texts.loading}</p> : shown.series.every((series) => series.points.length === 0) ? <p className="nx-empty">{t.emptyRange}</p> : (
            <div className="nx-charts">
              {shown.series.filter((series) => series.points.length > 0).map((series) => (
                <Chart key={`${series.kind}/${series.metric}`} series={series} data={shown} language={language} t={t} />
              ))}
            </div>
          )}
        </>
      )}
    </Panel>
  );
}
