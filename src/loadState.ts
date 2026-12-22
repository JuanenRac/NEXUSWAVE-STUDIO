// NEXUSWAVE-STUDIO - state of a request shown to the user.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError } from "./api/client";

/**
 * Nothing asked yet, answered, the server failed, it asks for the read token (or does not take the one given), it has had too
 * many wrong ones, or it could not be reached at all.
 */
export type LoadState = "loading" | "ready" | "error" | "unauthorized" | "limited" | "offline";

/** An answer from the server that is an error is told apart by its status; anything else (no network, no answer) is "offline". */
export function failureState(failure: unknown): LoadState {
  if (!(failure instanceof ApiError)) return "offline";
  if (failure.status === 401) return "unauthorized";
  return failure.status === 429 ? "limited" : "error";
}

/** The text key to show for a state that is not "ready". */
export const STATE_TEXT = {
  loading: "loading",
  error: "serverError",
  unauthorized: "unauthorized",
  limited: "tooManyAttempts",
  offline: "noServer",
} as const;
