// NEXUSWAVE-STUDIO - which sentence says each answer of the update routes.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError } from "../api/client";
import type { Language, Texts } from "../locales/index";
import { FIRMWARE_TEXTS, type FirmwareTexts } from "./nodeFirmwareText";
import { PACKAGE_TEXTS, type PackageTexts } from "./packagesText";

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

const PACKAGE_CODES: Record<string, keyof PackageTexts> = {
  system_off: "off",
  new_distribution: "new_distribution",
  lists_failed: "lists_failed",
  apt_failed: "apt_failed",
  plan_changed: "plan_changed",
};

/** The sentence of an answer about the Debian packages; the shared ones are those of the updates. */
export function packageProblem(failure: unknown, language: Language, texts: Texts): string {
  const own = failure instanceof ApiError ? PACKAGE_CODES[failure.code] : undefined;
  return own === undefined ? texts[failureText(failure)] : PACKAGE_TEXTS[language][own];
}

const FIRMWARE_CODES: Record<string, keyof FirmwareTexts> = {
  node_firmware_off: "off",
  no_key: "noKey",
  too_large: "too_large",
  bad_signature: "bad_image",
  bad_signature_file: "bad_image",
  hash_mismatch: "bad_image",
  bad_node: "bad_node",
  bad_address: "bad_address",
  bad_fingerprint: "bad_fingerprint",
  bad_certificate: "bad_certificate",
  bad_password: "bad_password",
  wrong_certificate: "wrong_certificate",
  unreachable: "unreachable",
  no_answer: "unreachable",
};

/** The sentence of an answer about the firmware of a node. What the node itself said is shown with its own short word. */
export function firmwareProblem(failure: unknown, language: Language, texts: Texts): string {
  if (failure instanceof ApiError && failure.code.startsWith("node_") && failure.code !== "node_firmware_off") {
    return `${FIRMWARE_TEXTS[language].refused}: ${failure.code.slice(5)}`;
  }
  const own = failure instanceof ApiError ? FIRMWARE_CODES[failure.code] : undefined;
  return own === undefined ? texts[failureText(failure)] : FIRMWARE_TEXTS[language][own];
}
