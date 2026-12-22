// NEXUSWAVE-STUDIO - which sentence says each answer of the update routes.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError } from "../api/client";
import type { Texts } from "../locales/index";

const CODES: Record<string, keyof Texts> = {
  unauthorized: "upWrongToken",
  forbidden: "upForbidden",
  too_many_attempts: "tooManyAttempts",
  admin_disabled: "upNoAdmin",
  update_off: "upOff",
  source_off: "upSourceOff",
  helper_unavailable: "upNoHelper",
  busy: "upBusy",
  no_plan: "upNoPlan",
  changed_since_check: "upNoPlan",
  not_newer: "upNotNewer",
  not_installed: "upNotInstalled",
  no_key: "upNoKey",
  bad_signature: "upBadSignature",
  hash_mismatch: "upBadSignature",
  bad_signature_file: "upBadSignature",
  missing_signature: "upUnsigned",
  bad_package: "upBadPackage",
  wrong_content: "upBadPackage",
  wrong_component: "upBadPackage",
  too_large: "upTooLarge",
  too_soon: "upTooSoon",
  download_failed: "upDownloadFailed",
  not_confirmed: "upNotConfirmed",
  nothing_to_go_back_to: "upNothingBack",
  unhealthy_rolled_back: "upRolledBack",
  unhealthy_after_rollback: "upUnhealthy",
};

export const codeText = (code: string): keyof Texts => CODES[code] ?? "upFailed";

export const failureText = (failure: unknown): keyof Texts => (failure instanceof ApiError ? codeText(failure.code) : "noServer");
