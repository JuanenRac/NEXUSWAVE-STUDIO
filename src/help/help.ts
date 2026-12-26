// NEXUSWAVE-STUDIO - the help of the console: its topics in a language, and the search.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { refreshInterval } from "../config";
import { RDS_TEXTS } from "../rds/text";
import { LANGUAGES, type Language } from "../locales/index";
import { THEME_TEXTS } from "../ui/theme/texts";
import { ACCOUNT_TEXTS } from "../views/accountText";
import { AUTOMATION_TEXTS } from "../views/automationText";
import { EMISSION_TEXTS } from "../views/emissionText";
import { RETENTION_TEXTS } from "../views/retentionText";
import { HISTORY_TEXTS } from "../views/historyText";
import { NAV_TEXTS } from "../views/navText";
import { OPERATION_TEXTS } from "../views/operationText";
import { NETWORK_TEXTS } from "../views/networkText";
import { NOTICE_TEXTS } from "../views/noticeText";
import { PAIRING_TEXTS } from "../views/pairingText";
import { powerTexts } from "../views/powerText";
import { silenceTexts } from "../views/silenceText";
import { alertTexts } from "../rds/alertText";
import { SYSTEM_TEXTS } from "../views/systemText";
import { transmitterTexts } from "../views/transmitterText";
import de from "./de";
import en from "./en";
import es from "./es";
import fr from "./fr";
import it from "./it";
import ja from "./ja";
import pt from "./pt";
import { TOPICS, type HelpText, type Topic } from "./types";
import zh from "./zh";

export { TOPICS, type Topic };
export const HELP_TEXTS: Record<Language, HelpText> = { en, es, de, fr, it, ja, zh, pt };

export interface HelpTopic {
  id: Topic;
  title: string;
  body: string[];
}

/** Puts in each {group.key} the text the console shows on that control, so that the help names it as it is written. */
function fill(language: Language, text: string): string {
  const groups: Record<string, Record<string, string>> = {
    t: LANGUAGES[language],
    ops: OPERATION_TEXTS[language],
    auto: AUTOMATION_TEXTS[language],
    air: EMISSION_TEXTS[language],
    keep: RETENTION_TEXTS[language],
    pair: PAIRING_TEXTS[language],
    net: NETWORK_TEXTS[language],
    note: NOTICE_TEXTS[language],
    power: powerTexts(language),
    tx: transmitterTexts(language),
    quiet: silenceTexts(language),
    rds: RDS_TEXTS[language],
    warn: alertTexts(language),
    acc: ACCOUNT_TEXTS[language],
    sys: SYSTEM_TEXTS[language],
    theme: THEME_TEXTS[language],
    nav: NAV_TEXTS[language],
    history: HISTORY_TEXTS[language],
    ui: { panel: HELP_TEXTS[language].panel },
  };
  return text.replace(/\{(\w+)(?:\.(\w+))?\}/g, (found, group: string, key?: string) => {
    if (group === "refresh" && key === undefined) return String(refreshInterval() / 1000);
    return (key === undefined ? undefined : groups[group]?.[key]) ?? found;
  });
}

const TITLES: Record<Exclude<Topic, "start">, string> = {
  history: "{history.title}",
  glance: "{nav.glance}",
  nodes: "{t.nodes}",
  alarms: "{t.alarms}",
  chain: "{t.chain}",
  redundancy: "{ops.title}",
  orders: "{ops.orders}",
  automation: "{auto.title}",
  silence: "{air.silence}",
  emission: "{air.log}",
  retention: "{keep.title}",
  silences: "{quiet.title}",
  warnings: "{warn.logTitle}",
  transmitter: "{tx.title}",
  power: "{power.title}",
  rds: "{rds.title}",
  accounts: "{acc.accounts}",
  updates: "{t.updates}",
  pairing: "{pair.title}",
  network: "{net.title}",
  notices: "{note.title}",
  system: "{sys.system}",
  help: "{sys.help}",
};

export function helpTopic(language: Language, id: Topic): HelpTopic {
  const help = HELP_TEXTS[language];
  return {
    id,
    title: id === "start" ? help.start : fill(language, TITLES[id]),
    body: help.topics[id].map((paragraph) => fill(language, paragraph)),
  };
}

/** Capitals, accents and full width forms do not count. The marks of Japanese kana are kept. */
const fold = (text: string): string => text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase();

/** The topics whose title or text has every word of the query; all of them for an empty query. */
export function searchHelp(language: Language, query: string): HelpTopic[] {
  const words = fold(query).split(/\s+/).filter((word) => word !== "");
  return TOPICS.map((id) => helpTopic(language, id)).filter((topic) => {
    const text = fold([topic.title, ...topic.body].join("\n"));
    return words.every((word) => text.includes(word));
  });
}
