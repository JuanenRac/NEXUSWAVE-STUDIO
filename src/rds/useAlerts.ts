// NEXUSWAVE-STUDIO - keeps the switches and the warnings that are on up to date, so every area can show them.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useCallback, useEffect, useState } from "react";
import { fetchAlerts, type Alerts } from "../api/warnings";
import { refreshInterval } from "../config";

export function useAlerts(token: string | null, enabled: boolean): { alerts: Alerts | null; reload: () => void } {
  const [alerts, setAlerts] = useState<Alerts | null>(null);
  const [changed, setChanged] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    let current = true;
    // A server that does not answer keeps the last warnings shown: they are not known to have ended.
    const load = () => fetchAlerts(token).then((found) => current && setAlerts(found), () => {});
    void load();
    const timer = setInterval(() => void load(), refreshInterval());
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [token, enabled, changed]);
  return { alerts, reload: useCallback(() => setChanged((count) => count + 1), []) };
}
