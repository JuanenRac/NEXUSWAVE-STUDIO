// NEXUSWAVE-STUDIO - reads the power state of the chosen transmitter node while its area is shown.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useCallback, useEffect, useState } from "react";
import { fetchPower, type PowerStatus } from "./api/power";
import { refreshInterval } from "./config";

export interface Power {
  node: string;
  choose: (node: string) => void;
  /** Null until the server answered for this node. */
  status: PowerStatus | null;
  failed: boolean;
  /** Takes an answer the server gave to a change. */
  receive: (status: PowerStatus) => void;
  fail: () => void;
  reload: () => void;
}

export function usePower(token: string, active: boolean): Power {
  const [node, choose] = useState("");
  const [found, setFound] = useState<{ node: string; status: PowerStatus } | null>(null);
  const [failed, setFailed] = useState(false);
  const [again, setAgain] = useState(0);

  useEffect(() => {
    setFailed(false);
    if (node === "" || !active) return;
    let current = true;
    const load = () =>
      void fetchPower(node, token).then(
        (status) => {
          if (!current) return;
          setFound({ node, status });
          setFailed(false);
        },
        () => current && setFailed(true),
      );
    load();
    const timer = setInterval(load, refreshInterval());
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [node, token, active, again]);

  const receive = useCallback((status: PowerStatus) => {
    setFound({ node, status });
    setFailed(false);
  }, [node]);

  return {
    node,
    choose,
    status: found?.node === node ? found.status : null,
    failed,
    receive,
    fail: () => setFailed(true),
    reload: () => setAgain((count) => count + 1),
  };
}
