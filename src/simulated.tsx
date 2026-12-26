// NEXUSWAVE-STUDIO - the one mark of simulated data. Whoever holds a reading that says it is simulated reports it here, and a
// single line in a corner of the screen says so for the whole console.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useId, useSyncExternalStore } from "react";

const sources = new Set<string>();
const listeners = new Set<() => void>();

export function reportSimulated(source: string, simulated: boolean): void {
  if (sources.has(source) === simulated) return;
  if (simulated) sources.add(source);
  else sources.delete(source);
  listeners.forEach((listener) => listener());
}

export const anySimulated = (): boolean => sources.size > 0;

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** Reports while the component that holds the reading is mounted; every section stays mounted, so the mark is on all of them. */
export function useSimulatedSource(simulated: boolean): void {
  const id = useId();
  useEffect(() => {
    reportSimulated(id, simulated);
    return () => reportSimulated(id, false);
  }, [id, simulated]);
}

export function useAnySimulated(): boolean {
  return useSyncExternalStore(subscribe, anySimulated, anySimulated);
}

export function SimulatedMark({ shown, label }: { shown: boolean; label: string }) {
  return shown ? <p className="nx-sim-mark" role="note" data-testid="simulated-mark">{label}</p> : null;
}
