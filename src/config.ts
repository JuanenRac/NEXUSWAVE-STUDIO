// NEXUSWAVE-STUDIO - settings read from studio.config.json.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import settings from "./studio.config.json";

/** How often the console asks the server, never faster than the minimum of the file; a bad value falls back to the minimum. */
export function refreshInterval(file: { refreshMs?: unknown; minRefreshMs?: unknown } = settings): number {
  const minimum = typeof file.minRefreshMs === "number" && file.minRefreshMs > 0 ? file.minRefreshMs : 1000;
  const wanted = file.refreshMs;
  return typeof wanted === "number" && Number.isFinite(wanted) ? Math.max(minimum, Math.round(wanted)) : minimum;
}

/** How often the chain is read while its level meters are on screen; 250 ms at least, 500 when the file says nothing usable. */
export function meterInterval(file: { meterRefreshMs?: unknown } = settings): number {
  const wanted = file.meterRefreshMs;
  return typeof wanted === "number" && Number.isFinite(wanted) ? Math.max(250, Math.round(wanted)) : 500;
}
