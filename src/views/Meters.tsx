// NEXUSWAVE-STUDIO - the level meters of one node of the chain. Only what the node reports is drawn: with nothing, or with
// readings that stopped coming, the bars are empty and the card says so; computed values are marked as simulated.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useRef, useState } from "react";
import type { ChainNode } from "../api/client";
import type { Language } from "../locales/index";
import { DBFS_SCALE, DEVIATION_SCALE, move, PILOT_SCALE, position, RDS_SCALE, REST, zoneOf, type Scale } from "./meterScale";
import { METER_TEXTS } from "./meterText";

/** A reading that has not changed for this long is not shown as current. */
export const STALE_AFTER_MS = 4000;

const TOP = 4;
const HEIGHT = 180;
const y = (place: number): number => TOP + HEIGHT * (1 - place);

interface BarProps {
  label: string;
  name: string;
  unit: string;
  scale: Scale;
  /** The level of the solid bar. */
  value?: number;
  /** The highest sample of the window, drawn faintly above the solid bar and held. */
  peak?: number;
  decimals?: number;
}

/** One vertical meter. The movement is drawn every frame on the SVG itself, without rendering the page again. */
function Bar({ label, name, unit, scale, value, peak, decimals = 1 }: BarProps) {
  const body = useRef<SVGRectElement>(null);
  const crest = useRef<SVGRectElement>(null);
  const hold = useRef<SVGRectElement>(null);
  const target = useRef({ value: 0, peak: 0 });
  target.current = { value: position(scale, value), peak: position(scale, peak ?? value) };
  const id = useRef(`nx-meter-${Math.random().toString(36).slice(2)}`).current;

  useEffect(() => {
    let frame = 0;
    let before = performance.now();
    let solid = REST;
    let top = REST;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
    const draw = (now: number) => {
      const elapsed = still ? 60_000 : now - before;
      before = now;
      solid = move(solid, target.current.value, now, elapsed);
      top = move(top, target.current.peak, now, elapsed);
      const show = (rect: SVGRectElement | null, place: number) => {
        rect?.setAttribute("y", String(y(place)));
        rect?.setAttribute("height", String(HEIGHT * place));
      };
      show(body.current, solid.shown);
      show(crest.current, top.shown);
      hold.current?.setAttribute("y", String(y(top.held) - 1));
      hold.current?.setAttribute("visibility", top.held > 0 ? "visible" : "hidden");
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  const shown = peak ?? value;
  const text = shown === undefined ? "\u2014" : shown.toFixed(decimals);
  return (
    <figure className="nx-meter" data-zone={shown === undefined ? "none" : zoneOf(scale, shown)} data-target={scale.target ? "" : undefined}>
      <svg viewBox={`0 0 52 ${HEIGHT + 2 * TOP}`} role="img" aria-label={`${name}: ${text} ${shown === undefined ? "" : unit}`}>
        <defs>
          <clipPath id={`${id}-body`}><rect ref={body} x="0" width="52" y={y(0)} height="0" /></clipPath>
          <clipPath id={`${id}-crest`}><rect ref={crest} x="0" width="52" y={y(0)} height="0" /></clipPath>
        </defs>
        <rect className="nx-meter-well" x="1" y={TOP - 3} width="26" height={HEIGHT + 6} rx="4" />
        {(["dim", "crest", "body"] as const).map((layer) => (
          <g key={layer} className={`nx-meter-${layer}`} clipPath={layer === "dim" ? undefined : `url(#${id}-${layer})`}>
            {scale.zones.map(([from, zone], index) => {
              const low = position(scale, from);
              const high = position(scale, scale.zones[index + 1]?.[0] ?? scale.max);
              return <rect key={from} data-zone={zone} x="4" width="20" y={y(high)} height={HEIGHT * (high - low)} />;
            })}
          </g>
        ))}
        {Array.from({ length: 35 }, (_, index) => <rect key={index} className="nx-meter-gap" x="4" width="20" y={TOP + (index + 1) * (HEIGHT / 36)} height="1.2" />)}
        <rect ref={hold} className="nx-meter-hold" x="4" width="20" y={y(0)} height="2" visibility="hidden" />
        {scale.ticks.map((tick) => (
          <text key={tick} x="31" y={y(position(scale, tick)) + 3}>{tick}</text>
        ))}
      </svg>
      <figcaption>
        <span className="nx-meter-name">{label}</span>
        <span className="nx-meter-value">{text}</span>
        <span className="nx-meter-unit">{unit}</span>
      </figcaption>
    </figure>
  );
}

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
  return (
    <div className="nx-meters" role="group" aria-label={`${t.meters}: ${node.node_id}`} data-state={fresh && node.meters !== undefined ? "live" : "none"}>
      <div className="nx-meters-head">
        {simulated ? <span className="nx-chip" data-state="sim">{t.simulated}</span> : null}
        {input?.silence ? <span className="nx-chip" data-state="warn">{t.silence}</span> : null}
        {clipped ? <span className="nx-chip nx-meter-clip">{t.clip}</span> : null}
        {note === null ? null : <span className="nx-meter-note" role="status">{note}</span>}
      </div>
      <div className="nx-meters-banks">
        <div className="nx-meters-bank">
          <p>{t.input} · dBFS</p>
          <Bar label="L" name={`${t.input} ${t.left}`} unit="dBFS" scale={DBFS_SCALE} value={input?.left.rms_dbfs} peak={input?.left.peak_dbfs} />
          <Bar label="R" name={`${t.input} ${t.right}`} unit="dBFS" scale={DBFS_SCALE} value={input?.right.rms_dbfs} peak={input?.right.peak_dbfs} />
        </div>
        {node.meters?.mpx === undefined ? null : (
          <div className="nx-meters-bank">
            <p>{t.composite}</p>
            <Bar label={t.deviation} name={t.deviation} unit="kHz" scale={DEVIATION_SCALE} value={mpx?.deviation_khz} />
            <Bar label={t.pilot} name={t.pilot} unit="%" scale={PILOT_SCALE} value={mpx?.pilot_percent} />
            <Bar label="RDS" name="RDS" unit="%" scale={RDS_SCALE} value={mpx?.rds_percent} />
          </div>
        )}
      </div>
    </div>
  );
}
