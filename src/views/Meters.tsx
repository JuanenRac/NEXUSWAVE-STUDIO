// NEXUSWAVE-STUDIO - the level meters of one node of the chain: the broadcast level meter of the input and the gauges of
// the composite signal. Only what the node reports is drawn: with nothing, or with readings that stopped coming, they are
// dark and the card says so; computed values are marked as simulated.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import type { ChainNode } from "../api/client";
import { Gauge } from "../instruments/Gauge";
import { LevelMeter } from "../instruments/LevelMeter";
import type { Language } from "../locales/index";
import { DEVIATION_SCALE, PILOT_SCALE, RDS_SCALE } from "./meterScale";
import { METER_TEXTS } from "./meterText";

/** A reading that has not changed for this long is not shown as current. */
export const STALE_AFTER_MS = 4000;

/** True while the readings of the node keep coming: their time changes. */
function useFresh(updatedMs: number): boolean {
  const [fresh, setFresh] = useState(true);
  useEffect(() => {
    setFresh(true);
    const timer = setTimeout(() => setFresh(false), STALE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [updatedMs]);
  return fresh;
}

export function NodeMeters({ node, simulated, connected, language }: { node: ChainNode; simulated: boolean; connected: boolean; language: Language }) {
  const t = METER_TEXTS[language];
  const fresh = useFresh(node.updated_ms) && connected;
  const meters = fresh ? node.meters : undefined;
  const input = meters?.input;
  const mpx = meters?.mpx;
  // A node with meters and no input reading has had no audio to measure: that is said, not drawn as silence.
  const note = node.meters === undefined ? t.noData : !fresh ? t.stale : node.meters.input === undefined ? `${t.input}: ${t.noData}` : null;
  const clipped = (input?.clipped_samples ?? 0) + (mpx?.clipped_samples ?? 0) > 0;
  const stamp = node.updated_ms;
  const computed = simulated && meters !== undefined;
  const channel = (name: string, short: string, side: { peak_dbfs: number; rms_dbfs: number } | undefined) =>
    ({ name: `${t.input} ${name}`, short, peak: side?.peak_dbfs ?? null, rms: side?.rms_dbfs ?? null, clip: (input?.clipped_samples ?? 0) > 0 });
  return (
    <div className="nx-meters" role="group" aria-label={`${t.meters}: ${node.node_id}`} data-state={fresh && node.meters !== undefined ? "live" : "none"}>
      <div className="nx-meters-head">
        <p>{t.input} · dBFS</p>
        {input?.silence ? <span className="nx-chip" data-state="warn">{t.silence}</span> : null}
        {clipped ? <span className="nx-chip nx-meter-clip">{t.clip}</span> : null}
        {note === null ? null : <span className="nx-meter-note" role="status">{note}</span>}
      </div>
      <LevelMeter stamp={stamp} decimals={1} simulated={computed} silent={input?.silence === true}
        words={{ noData: t.noData, silence: t.silence, simulated: t.simulated, clip: t.clip }}
        channels={[channel(t.left, "L", input?.left), channel(t.right, "R", input?.right)]} />
      {node.meters?.mpx === undefined ? null : (
        <>
          <div className="nx-meters-head"><p>{t.composite}</p></div>
          <div className="nx-gauges">
            <Gauge label={t.deviation} unit="kHz" scale={DEVIATION_SCALE} stamp={stamp} simulated={computed} value={mpx?.deviation_khz ?? null} />
            <Gauge label={t.pilot} unit="%" scale={PILOT_SCALE} stamp={stamp} simulated={computed} value={mpx?.pilot_percent ?? null} />
            <Gauge label="RDS" unit="%" scale={RDS_SCALE} stamp={stamp} simulated={computed} value={mpx?.rds_percent ?? null} />
          </div>
        </>
      )}
    </div>
  );
}
