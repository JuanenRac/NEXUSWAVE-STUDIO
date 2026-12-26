// NEXUSWAVE-STUDIO - what the reason codes of the main and backup chain mean (catalogue of NEXUSWAVE-CORE).
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Language } from "../locales/index";
import catalogue from "../redundancy/reasons.json";

const REASONS: Record<string, Record<string, string>> = catalogue;

/** The text of one code; a code that is not in the catalogue is shown as it is. */
export function reasonText(code: string, language: Language): string {
  return Object.hasOwn(REASONS, code) ? REASONS[code][language] ?? REASONS[code].en : code;
}

/** The text of the reason of an event, which may join several codes with commas. */
export const describeReason = (reason: string, language: Language): string =>
  reason.split(",").filter((code) => code !== "").map((code) => reasonText(code, language)).join(", ");
