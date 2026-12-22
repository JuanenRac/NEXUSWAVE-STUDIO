// NEXUSWAVE-STUDIO - state of a request shown to the user.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError } from "./api/client";

/** Nothing asked yet, answered, the server refused or failed, or the server could not be reached at all. */
export type LoadState = "loading" | "ready" | "error" | "offline";

/** An answer from the server that is an error is "error"; anything else (no network, no answer) is "offline". */
export function failureState(failure: unknown): LoadState {
  return failure instanceof ApiError ? "error" : "offline";
}

/** The text key to show for a state that is not "ready". */
export const STATE_TEXT = { loading: "loading", error: "serverError", offline: "noServer" } as const;
