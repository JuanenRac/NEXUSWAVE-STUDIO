// NEXUSWAVE-STUDIO - the steps of a task drawn as a chain: done, current and still to come.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { Icon, type IconName } from "./Icon";

export interface Step {
  icon: IconName;
  label: string;
  state: "done" | "now" | "todo" | "error";
}

/** A picture of where the task stands: the buttons and messages beside it say the same in words. */
export function Steps({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="nx-steps" aria-hidden="true">
      {steps.map((step) => (
        <li key={step.label} data-state={step.state}>
          <span className="nx-step-icon"><Icon name={step.state === "done" ? "ok" : step.icon} size={20} /></span>
          <span>{step.label}</span>
        </li>
      ))}
    </ol>
  );
}
