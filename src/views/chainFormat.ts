// NEXUSWAVE-STUDIO - how the values of the audio chain are shown.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { ChainNode } from "../api/client";

export type LimiterState = "off" | "idle" | "active";

/** Off when it is not enabled; active only when it is enabled and acting; otherwise enabled and idle. */
export function limiterState(node: ChainNode): LimiterState {
  if (!node.peak_limiter.enabled) return "off";
  return node.peak_limiter.active ? "active" : "idle";
}

/** Share of RTP packets lost, in percent with two decimals; 0 while nothing was received. */
export function lossPercent(node: ChainNode): number {
  const { received, lost } = node.rtp;
  const total = received + lost;
  return total === 0 ? 0 : Math.round((lost / total) * 10000) / 100;
}

export const formatLevel = (node: ChainNode): string => `${node.level_dbfs.toFixed(1)} dBFS`;

export const formatDrift = (node: ChainNode): string => {
  const value = node.clock_drift_ppm;
  return `${value > 0 ? "+" : ""}${value.toFixed(2)} ppm`;
};

/** Texts of the limiter, to be looked up in the language files. */
export const LIMITER_TEXT = { off: "limiterOff", idle: "limiterIdle", active: "limiterActive" } as const;
