// NEXUSWAVE-STUDIO - which text names each value of the chain and order panels.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { CommandName, CommandStatus } from "../api/commands";
import { ApiError } from "../api/client";
import type { Event, Health, Leg, Lock } from "../api/redundancy";
import type { OperationTexts } from "./operationText";

type Key = keyof OperationTexts;

export const LEG_TEXT: Record<Leg, Key> = { main: "legMain", backup: "legBackup" };
export const HEALTH_TEXT: Record<Health, Key> = { ok: "healthOk", degraded: "healthDegraded", failed: "healthFailed", unknown: "healthUnknown" };
export const LOCK_TEXT: Record<Lock, Key> = { flapping: "lockFlapping", split_brain: "lockSplit" };
export const EVENT_TEXT: Record<Event["kind"], Key> = {
  leg_health: "kindLegHealth", switch: "kindSwitch", override_set: "kindOverrideSet", override_released: "kindOverrideReleased",
  locked: "kindLocked", unlocked: "kindUnlocked", no_usable_standby: "kindNoStandby",
};
export const NAME_TEXT: Record<CommandName, Key> = {
  identify: "identify", restart: "restart", "transmitter.stop": "stop", "transmitter.start": "start", "rds.apply": "rdsApply", "transmitter.power.set": "powerSet",
};
export const STATUS_TEXT: Record<CommandStatus, Key> = {
  sent: "sent", acknowledged: "acknowledged", done: "done", rejected: "rejected", failed: "failed", timed_out: "timedOut",
};

export function orderFailure(failure: unknown, texts: OperationTexts): string {
  if (!(failure instanceof ApiError)) return texts.notDone;
  if (failure.code === "no_broker") return texts.noBroker;
  if (failure.code === "busy") return texts.busy;
  return failure.status === 401 || failure.status === 403 ? texts.denied : texts.notDone;
}
