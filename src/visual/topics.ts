// NEXUSWAVE-STUDIO - the drawing of each section, shown in its panel and in the help.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Topic } from "../help/types";
import type { IconName } from "./Icon";

export const TOPIC_ICONS: Record<Topic, IconName> = {
  start: "info", history: "chart", glance: "chart", nodes: "node", alarms: "alarm", chain: "wave", network: "network", redundancy: "branch",
  orders: "restart", automation: "calendar", silence: "mute", emission: "tx", silences: "mute", warnings: "critical", retention: "disk",
  transmitter: "tx", power: "power", rds: "rds", accounts: "user", updates: "update", pairing: "phone", notices: "mail", system: "broker", help: "help",
};
