// NEXUSWAVE-STUDIO - new firmware for a node, sent through the server (administrator).
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

/** An image of a node is never larger than this; the server refuses it too. */
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
/** Uploading an image and verifying it takes longer than a reading. */
export const IMAGE_TIMEOUT_MS = 120_000;

export interface FirmwarePlan {
  id: string;
  component: string;
  board: string;
  version: string;
  size: number;
  sha256: string;
}

export interface FirmwareJob {
  nodeId: string;
  component: string;
  version: string;
  state: "running" | "done" | "failed";
  error: string | null;
}

export interface FirmwareStatus {
  enabled: boolean;
  simulated: boolean;
  keyConfigured: boolean;
  plan: FirmwarePlan | null;
  job: FirmwareJob | null;
  history: FirmwareJob[];
}

/** What one send carries. The address, the certificate and the password are used once and kept nowhere. */
export interface NodeTarget {
  plan: string;
  node_id: string;
  confirm: string;
  host: string;
  port: number;
  /** SHA-256 of the certificate of the node. */
  fingerprint: string;
  /** That certificate (PEM). */
  certificate: string;
  password: string;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown): string => (typeof value === "string" ? value : "");

function parsePlan(value: unknown): FirmwarePlan | null {
  if (!isObject(value) || typeof value.id !== "string") return null;
  return {
    id: value.id,
    component: text(value.component),
    board: text(value.board),
    version: text(value.version),
    size: typeof value.size === "number" ? value.size : 0,
    sha256: text(value.sha256),
  };
}

function parseJob(value: unknown): FirmwareJob | null {
  if (!isObject(value) || !["running", "done", "failed"].includes(value.state as string)) return null;
  return {
    nodeId: text(value.node_id),
    component: text(value.component),
    version: text(value.version),
    state: value.state as FirmwareJob["state"],
    error: typeof value.error === "string" ? value.error : null,
  };
}

export function parseFirmwareStatus(body: unknown): FirmwareStatus {
  const data = isObject(body) ? body : {};
  return {
    enabled: data.enabled === true,
    simulated: data.simulated === true,
    keyConfigured: data.keyConfigured === true,
    plan: parsePlan(data.plan),
    job: parseJob(data.job),
    history: Array.isArray(data.history) ? data.history.flatMap((item) => parseJob(item) ?? []) : [],
  };
}

export class NodeFirmwareApi {
  constructor(private readonly token: string, private readonly fetcher: typeof fetch = (input, init) => fetch(input, init)) {}

  private async call(path: string, init: RequestInit = {}, timeout = REQUEST_TIMEOUT_MS): Promise<unknown> {
    const response = await this.fetcher(`/api/v1/node-firmware${path}`, {
      ...init,
      signal: AbortSignal.timeout(timeout),
      headers: { authorization: `Bearer ${this.token}`, ...(init.headers as Record<string, string> | undefined) },
    });
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      // the status is all there is
    }
    if (!response.ok) throw new ApiError(response.status, (isObject(body) && text(body.error)) || "unknown");
    return body;
  }

  async status(): Promise<FirmwareStatus> {
    return parseFirmwareStatus(await this.call(""));
  }

  async upload(image: Blob, signature: string): Promise<void> {
    await this.call(
      "/image",
      { method: "POST", body: image, headers: { "content-type": "application/octet-stream", "x-nexuswave-signature": signature } },
      IMAGE_TIMEOUT_MS,
    );
  }

  async send(target: NodeTarget): Promise<void> {
    await this.call("/send", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(target) });
  }
}
