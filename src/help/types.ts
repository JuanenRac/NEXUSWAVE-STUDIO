// NEXUSWAVE-STUDIO - the shape of the help of one language.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

/** One topic per section of the page, named by the id of its panel; "start" is the top of the page. */
export const TOPICS = [
  "start", "history", "glance", "nodes", "alarms", "chain", "network", "redundancy", "orders", "automation", "silence", "emission", "silences", "warnings", "retention", "transmitter", "power", "rds", "accounts", "updates", "pairing", "notices", "system", "help",
] as const;
export type Topic = (typeof TOPICS)[number];

export interface HelpText {
  /** The name of the help of one section. */
  panel: string;
  search: string;
  none: string;
  /** The title of the "start" topic; the others take the title of their panel. */
  start: string;
  topics: Record<Topic, string[]>;
}
