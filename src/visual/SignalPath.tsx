// NEXUSWAVE-STUDIO - the path of the signal, from the audio input to the transmitter, drawn from what the nodes report. Choosing a
// stage opens its readings. It only reads: nothing here switches RF on.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { Fragment, useEffect, useState } from "react";
import type { ChainNode, ChainStatus, NodeState } from "../api/client";
import { fetchHistory } from "../api/history";
import type { Language, Texts } from "../locales/index";
import { Panel } from "../ui/components/Panel";
import { formatDrift, formatLevel, LIMITER_TEXT, limiterState, lossPercent } from "../views/chainFormat";
import { HISTORY_TEXTS } from "../views/historyText";
import { METER_TEXTS } from "../views/meterText";
import { latestFigures } from "../views/transmitterFormat";
import { transmitterText } from "../views/transmitterText";
import { Icon, type IconName } from "./Icon";
import { inputPeak, pathNode, ratio, STAGES, stageTone, MAX_DEVIATION_KHZ, type StageId, type Tone, type TxReading } from "./model";
import { Facts, Ring, type Fact } from "./parts";
import { VISUAL_TEXTS } from "./text";

const DASH = "\u2014";
/** Older points are not of now. */
const RECENT_MS = 120_000;
const ASKED = 8;

/** The first node whose history has figures of a transmitter in the last minutes; null when none has. */
function useTransmitter(nodes: NodeState[], token: string | null, active: boolean): TxReading | null {
  const [found, setFound] = useState<TxReading | null>(null);
  const names = nodes.filter((node) => node.online).map((node) => node.node_id).slice(0, ASKED).join(" ");
  useEffect(() => {
    if (!active || names === "") {
      setFound(null);
      return;
    }
    let current = true;
    const load = async () => {
      for (const node_id of names.split(" ")) {
        const data = await fetchHistory(node_id, RECENT_MS, fetch, token).catch(() => null);
        const series = data?.series.filter((item) => item.kind === "transmitter" && item.points.length > 0) ?? [];
        if (data && series.length > 0) {
          if (current) setFound({ node_id, simulated: series.some((item) => item.simulated), figures: latestFigures(data) });
          return;
        }
      }
      if (current) setFound(null);
    };
    void load();
    const timer = setInterval(() => void load(), 10_000);
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [names, token, active]);
  return found;
}

interface Props {
  chain: ChainStatus;
  nodes: NodeState[];
  token: string | null;
  /** The area with the drawing is the one shown: the transmitter is not asked for otherwise. */
  active: boolean;
  language: Language;
  texts: Texts;
  id: string;
  onOpen: (area: "chain" | "rds" | "transmitter") => void;
}

export function SignalPath({ chain, nodes, token, active, language, texts, id, onOpen }: Props) {
  const t = VISUAL_TEXTS[language];
  const meter = METER_TEXTS[language];
  const tx = transmitterText(language);
  const [chosen, setNode] = useState("");
  const [stage, setStage] = useState<StageId | null>(null);
  const node = pathNode(chain.nodes, chosen);
  const radio = useTransmitter(nodes, token, active);
  const simulated = node?.simulated ?? chain.simulated;
  const mpx = node?.meters?.mpx;

  const name: Record<StageId, string> = { input: t.input, processing: t.processing, rds: "RDS", mpx: "MPX", tx: t.transmitter };
  const icon: Record<StageId, IconName> = { input: "input", processing: "processing", rds: "rds", mpx: "mpx", tx: "tx" };
  const word: Record<Tone, string> = { ok: t.stateOk, warn: t.stateWarn, error: t.stateWarn, off: t.stateOff };
  const number = (value: number | null | undefined, unit: string, digits = 1): string => (value === null || value === undefined ? DASH : `${value.toFixed(digits)} ${unit}`);
  const reading = (one: StageId): string => {
    if (one === "tx") {
      const watts = radio?.figures.forward_power_w;
      return watts === undefined ? (radio?.figures.frequency_mhz === undefined ? DASH : `${radio.figures.frequency_mhz} MHz`) : `${watts} W`;
    }
    if (node === null) return DASH;
    if (one === "input") return formatLevel(node);
    if (one === "processing") return texts[LIMITER_TEXT[limiterState(node)]];
    if (one === "rds") return node.rds.ps === "" ? DASH : node.rds.ps;
    return number(mpx?.deviation_khz, "kHz");
  };

  const facts = (one: StageId): Fact[] => {
    if (one === "tx") {
      const figures = radio?.figures ?? {};
      const yes = (value: number | undefined, on: "open" | "muted" | "faultYes", off: "closed" | "unmuted" | "faultNo") => (value === undefined ? DASH : tx(value ? on : off));
      return [
        { icon: "node", label: t.node, value: radio?.node_id ?? DASH },
        { icon: "power", label: tx("output"), value: figures.forward_power_w === undefined ? DASH : `${figures.forward_power_w} W` },
        { icon: "wave", label: tx("frequency"), value: figures.frequency_mhz === undefined ? DASH : `${figures.frequency_mhz} MHz` },
        { icon: "lock", label: tx("interlock"), value: yes(figures.interlock_open, "open", "closed"), tone: figures.interlock_open ? "warn" : undefined },
        { icon: "mute", label: tx("silence"), value: yes(figures.muted, "muted", "unmuted"), tone: figures.muted ? "warn" : undefined },
        { icon: "warn", label: tx("fault"), value: yes(figures.fault_active, "faultYes", "faultNo"), tone: figures.fault_active ? "error" : undefined },
      ];
    }
    const at = (value: (item: ChainNode) => string): string => (node === null ? DASH : value(node));
    if (one === "input") {
      const peak = node === null ? null : inputPeak(node);
      const input = node?.meters?.input;
      return [
        { icon: "speaker", label: texts.level, value: at(formatLevel) },
        { icon: "chart", label: t.peak, value: number(peak, "dBFS") },
        { icon: "mute", label: meter.silence, value: input === undefined ? DASH : input.silence ? meter.silence : t.stateOk, tone: input?.silence ? "warn" : undefined },
        { icon: "network", label: texts.rtpLost, value: at((item) => `${item.rtp.lost} (${lossPercent(item)} %)`), tone: node !== null && node.rtp.lost > 0 ? "warn" : undefined },
      ];
    }
    if (one === "processing") {
      return [
        { icon: "processing", label: texts.limiter, value: at((item) => texts[LIMITER_TEXT[limiterState(item)]]), tone: node !== null && limiterState(node) === "active" ? "warn" : undefined },
        { icon: "clock", label: texts.clockDrift, value: at(formatDrift) },
      ];
    }
    if (one === "rds") {
      return [
        { icon: "version", label: texts.rdsPi, value: at((item) => item.rds.pi) },
        { icon: "rds", label: texts.rdsPs, value: at((item) => (item.rds.ps === "" ? texts.noPs : item.rds.ps)) },
        { icon: "wave", label: "RDS", value: number(mpx?.rds_percent, "%") },
      ];
    }
    return [
      { icon: "mpx", label: meter.deviation, value: number(mpx?.deviation_khz, "kHz") },
      { icon: "wave", label: meter.pilot, value: number(mpx?.pilot_percent, "%") },
      { icon: "rds", label: "RDS", value: number(mpx?.rds_percent, "%") },
    ];
  };

  const target = { input: "chain", processing: "chain", rds: "rds", mpx: "chain", tx: "transmitter" } as const;
  const marked = (one: StageId): boolean => (one === "tx" ? radio?.simulated === true : node !== null && simulated);

  return (
    <Panel id={id} title={t.signalPath}>
      {chain.nodes.length > 1 ? (
        <div className="nx-pills" role="group" aria-label={t.node}>
          {chain.nodes.map((item) => (
            <button key={item.node_id} type="button" aria-pressed={item.node_id === node?.node_id} onClick={() => setNode(item.node_id)}>
              <Icon name="node" size={15} />{item.node_id}
            </button>
          ))}
        </div>
      ) : null}
      <ol className="nx-path">
        {STAGES.map((one, index) => {
          const tone = stageTone(one, node, radio);
          return (
            <Fragment key={one}>
              {index === 0 ? null : <li className="nx-link" aria-hidden="true" data-flow={tone !== "off" || undefined} />}
              <li>
                <button type="button" className="nx-stage" data-tone={tone} data-simulated={marked(one) || undefined} aria-pressed={stage === one}
                  onClick={() => setStage(stage === one ? null : one)}>
                  <span className="nx-stage-icon"><Icon name={icon[one]} size={28} /></span>
                  <span className="nx-stage-name">{name[one]}</span>
                  <span className="nx-stage-value">{reading(one)}</span>
                  <span className="nx-stage-state">{word[tone]}</span>
                  {marked(one) ? <span className="nx-stage-sim">{HISTORY_TEXTS[language].simulated}</span> : null}
                </button>
              </li>
            </Fragment>
          );
        })}
      </ol>
      {stage === null ? <p className="nx-hint">{t.signalHint}</p> : (
        <div className="nx-stage-detail" data-testid="stage-detail">
          <div className="nx-stage-head">
            <h3><Icon name={icon[stage]} />{name[stage]}</h3>
            <button type="button" onClick={() => onOpen(target[stage])}>{t.openSection}</button>
          </div>
          <div className="nx-stage-body">
            {stage === "mpx" ? <Ring share={ratio(mpx?.deviation_khz, MAX_DEVIATION_KHZ)} value={number(mpx?.deviation_khz, "kHz")} label={meter.deviation}
              tone={(mpx?.deviation_khz ?? 0) > MAX_DEVIATION_KHZ ? "warn" : "ok"} /> : null}
            <Facts items={facts(stage)} />
          </div>
        </div>
      )}
    </Panel>
  );
}
