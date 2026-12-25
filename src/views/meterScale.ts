// NEXUSWAVE-STUDIO - the scales of the composite signal: what is right and what is too much.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { GaugeScale } from "../instruments/Gauge";

/** Peak deviation in kHz: 75 is the limit of the broadcast. */
export const DEVIATION_SCALE: GaugeScale = { min: 0, max: 100, zones: [[0, "ok"], [70, "warn"], [75, "over"]], ticks: [0, 25, 50, 75, 100] };
/** Pilot in percent of 75 kHz: 8 to 10 is right. */
export const PILOT_SCALE: GaugeScale = { min: 0, max: 12, zones: [[0, "warn"], [8, "ok"], [10, "warn"], [11, "over"]], ticks: [0, 4, 8, 10, 12], target: true };
/** RDS in percent of 75 kHz: 1.3 to 10 (1 to 7.5 kHz) is allowed; 2.7 is usual. */
export const RDS_SCALE: GaugeScale = { min: 0, max: 10, zones: [[0, "warn"], [1.3, "ok"], [8, "warn"]], ticks: [0, 2, 4, 6, 8, 10], target: true };
