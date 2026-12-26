// NEXUSWAVE-STUDIO - the nodes: a card for each with its state, when it was last heard and its alarms.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Alarm } from "../api/alarms";
import type { NodeState } from "../api/client";
import { PanelHelp } from "../help/PanelHelp";
import type { Language, Texts } from "../locales/index";
import { STATE_TEXT, type LoadState } from "../loadState";
import { LoadNotice } from "../ui/components/LoadNotice";
import { Panel } from "../ui/components/Panel";
import { StatusBadge } from "../ui/components/StatusBadge";
import { Icon } from "../visual/Icon";
import { Facts } from "../visual/parts";
import { CONSOLE_TEXTS } from "./consoleText";
import { heardAgo, sortNodes } from "./nodeCards";

interface Props {
  nodes: NodeState[];
  state: LoadState;
  alarms: readonly Alarm[];
  onAlarms: () => void;
  language: Language;
  texts: Texts;
}

export function Overview({ nodes, state, alarms, onAlarms, language, texts }: Props) {
  const t = CONSOLE_TEXTS[language];
  const now = Date.now();
  return (
    <Panel id="nodes" title={texts.nodes} busy={state === "loading"}>
      <PanelHelp topic="nodes" language={language} />
      {state === "ready" ? (nodes.length === 0 ? <p>{texts.noNodes}</p> : null) : <LoadNotice state={state} text={texts[STATE_TEXT[state]]} />}
      <ul className="nx-cards">
        {sortNodes(nodes, alarms).map((node) => {
          const mine = alarms.filter((alarm) => alarm.node_id === node.node_id).length;
          const heard = heardAgo(node.last_seen_ms, now, language);
          return (
            <li key={node.node_id} className="nx-card" data-state={!node.online || mine > 0 ? "warn" : "ok"} data-online={node.online}>
              <div className="nx-card-head">
                <span className="nx-avatar"><Icon name="node" size={24} /></span>
                <span className="nx-card-name">{node.node_id}</span>
                <StatusBadge online={node.online} label={node.online ? texts.online : texts.offline} />
              </div>
              <Facts items={[
                { icon: "clock", label: t.lastHeard, value: heard ?? "\u2014" },
                { icon: "send", label: t.lastMessage, value: node.last_message === "" ? "\u2014" : node.last_message },
              ]} />
              {mine === 0 ? <p className="nx-card-note"><Icon name="ok" size={15} />{t.noNodeAlarms}</p> : (
                <button type="button" onClick={onAlarms}><Icon name="alarm" size={15} />{t.nodeAlarms}: {mine}</button>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
