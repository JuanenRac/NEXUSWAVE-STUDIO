// NEXUSWAVE-STUDIO - the readings that matter, of every section, at a glance. What nothing reports is a dash.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Alarms as AlarmsData } from "../api/alarms";
import type { Automation as AutomationData } from "../api/automation";
import type { ChainStatus, NodeState } from "../api/client";
import type { Redundancy as RedundancyData } from "../api/redundancy";
import { PanelHelp } from "../help/PanelHelp";
import type { Language, Texts } from "../locales/index";
import type { LoadState } from "../loadState";
import { Panel } from "../ui/components/Panel";
import { nameOf } from "./automationFormat";
import { AUTOMATION_TEXTS } from "./automationText";
import { NodeMeters } from "./Meters";
import { formatDrift, formatLevel, LIMITER_TEXT, limiterState, lossPercent } from "./chainFormat";
import { NAV_TEXTS } from "./navText";
import { LEG_TEXT } from "./operationFormat";
import { OPERATION_TEXTS } from "./operationText";
import type { Area } from "./Sidebar";
import { Tile } from "./Tile";

const DASH = "\u2014";

interface Props {
  nodes: NodeState[];
  nodesState: LoadState;
  alarms: AlarmsData;
  alarmsState: LoadState;
  chain: ChainStatus;
  chainState: LoadState;
  redundancy: RedundancyData;
  automation: AutomationData;
  language: Language;
  texts: Texts;
  onOpen: (area: Area) => void;
}

export function Glance({ nodes, nodesState, alarms, alarmsState, chain, chainState, redundancy, automation, language, texts, onOpen }: Props) {
  const t = NAV_TEXTS[language];
  const ops = OPERATION_TEXTS[language];
  const auto = AUTOMATION_TEXTS[language];
  const nodesReady = nodesState === "ready";
  const online = nodes.filter((node) => node.online).length;
  const alarmsReady = alarmsState === "ready";
  const waiting = alarms.active.filter((alarm) => !alarm.acknowledged).length;
  const selection = automation.state;
  const schedule = automation.schedule;
  const chainMark = chain.simulated ? t.simulatedShort : undefined;
  const legMark = redundancy.simulated ? t.simulatedShort : undefined;
  const autoMark = selection?.simulated ? t.simulatedShort : undefined;
  return (
    <Panel id="glance" title={t.glance}>
      <PanelHelp topic="glance" language={language} />
      <div className="nx-tiles nx-tiles-big">
        <Tile icon="node" label={t.nodesOnline} value={nodesReady ? `${online} / ${nodes.length}` : DASH} level={nodesReady && nodes.length > 0 ? (online === nodes.length ? "ok" : "warn") : undefined} />
        <Tile
          icon="alarm"
          label={t.alarmsCount}
          value={alarmsReady ? String(alarms.active.length) : DASH}
          note={alarmsReady && waiting > 0 ? `${t.unacknowledged}: ${waiting}` : undefined}
          level={alarmsReady ? (alarms.active.length === 0 ? "ok" : "warn") : undefined}
          onOpen={() => onOpen("alarms")}
        />
        {redundancy.chains.length === 0 ? (
          <Tile icon="branch" label={ops.active} value={DASH} />
        ) : redundancy.chains.map((item) => (
          <Tile key={item.chain_id} icon="branch" label={`${ops.active} (${item.chain_id})`} value={ops[LEG_TEXT[item.active]]} simulated={legMark} onOpen={() => onOpen("chain")} />
        ))}
        <Tile icon="source" label={auto.source} value={selection === null || schedule === null ? DASH : nameOf(schedule.sources, selection.source)} simulated={autoMark} onOpen={() => onOpen("automation")} />
        <Tile icon="profile" label={auto.profile} value={selection === null || schedule === null ? DASH : nameOf(schedule.profiles, selection.profile)} simulated={autoMark} onOpen={() => onOpen("automation")} />
      </div>
      {chain.nodes.length === 0 ? <p className="nx-empty">{t.noReadings}</p> : (
        <div className="nx-readings">
          {chain.nodes.map((node) => {
            const limiter = limiterState(node);
            return (
              <article key={node.node_id} className="nx-reading">
                <h3>{node.node_id}</h3>
                <NodeMeters node={node} simulated={node.simulated ?? chain.simulated} connected={chainState === "ready"} language={language} />
                <div className="nx-tiles">
                  <Tile icon="speaker" label={texts.level} value={formatLevel(node)} simulated={chainMark} />
                  <Tile icon="clock" label={texts.clockDrift} value={formatDrift(node)} simulated={chainMark} />
                  <Tile icon="network" label={texts.rtpLost} value={`${lossPercent(node)} %`} note={String(node.rtp.lost)} simulated={chainMark} />
                  <Tile icon="processing" label={texts.limiter} value={texts[LIMITER_TEXT[limiter]]} level={limiter === "active" ? "warn" : undefined} simulated={chainMark} />
                  <Tile icon="version" label={texts.rdsPi} value={node.rds.pi} simulated={chainMark} />
                  <Tile icon="rds" label={texts.rdsPs} value={node.rds.ps === "" ? DASH : node.rds.ps} simulated={chainMark} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Panel>
  );
}
