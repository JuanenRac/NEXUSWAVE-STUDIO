// NEXUSWAVE-STUDIO - the administrator's update calls to the server.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

export const COMPONENTS = ["server", "studio"] as const;
export type Component = (typeof COMPONENTS)[number];

/** A check or an upload downloads and verifies a whole package before it answers. */
export const TRANSFER_TIMEOUT_MS = 180_000;

export interface Plan {
  id: string;
  component: Component;
  version: string;
  current: string;
}

export interface Job {
  kind: "update" | "rollback";
  component: Component;
  version: string;
  from: string;
  state: "running" | "done" | "failed";
  step: string;
  error: string | null;
}

export interface UpdateStatus {
  enabled: boolean;
  simulated: boolean;
  sources: { github: boolean; package: boolean };
  keyConfigured: boolean;
  components: Record<Component, { installed: string | null; previous: string | null }>;
  plan: Plan | null;
  job: Job | null;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown): string | null => (typeof value === "string" ? value : null);
const isComponent = (value: unknown): value is Component => COMPONENTS.includes(value as Component);

export function parsePlan(value: unknown): Plan | null {
  if (!isObject(value) || !isComponent(value.component)) return null;
  const { id, version, current } = value;
  return typeof id === "string" && typeof version === "string" && typeof current === "string" ? { id, component: value.component, version, current } : null;
}

function parseJob(value: unknown): Job | null {
  if (!isObject(value) || !isComponent(value.component) || !["running", "done", "failed"].includes(value.state as string)) return null;
  return {
    kind: value.kind === "rollback" ? "rollback" : "update",
    component: value.component,
    version: text(value.version) ?? "",
    from: text(value.from) ?? "",
    state: value.state as Job["state"],
    step: text(value.step) ?? "",
    error: text(value.error),
  };
}

export function parseStatus(body: unknown): UpdateStatus {
  const data = isObject(body) ? body : {};
  const sources = isObject(data.sources) ? data.sources : {};
  const components = isObject(data.components) ? data.components : {};
  const one = (name: Component) => {
    const item = isObject(components[name]) ? components[name] : {};
    return { installed: text(item.installed), previous: text(item.previous) };
  };
  return {
    enabled: data.enabled === true,
    simulated: data.simulated === true,
    sources: { github: sources.github === true, package: sources.package === true },
    keyConfigured: data.keyConfigured === true,
    components: { server: one("server"), studio: one("studio") },
    plan: parsePlan(data.plan),
    job: parseJob(data.job),
  };
}

/** The signature file as the header carries it, or null when it cannot be one (a signature file is plain ASCII and short). */
export function signatureHeader(content: string): string | null {
  return content.length > 0 && content.length <= 2048 && /^[\x09\x0a\x0d\x20-\x7e]+$/.test(content) ? btoa(content) : null;
}

export class UpdateApi {
  constructor(private readonly token: string, private readonly fetcher: typeof fetch = (input, init) => fetch(input, init)) {}

  private async call(path: string, init: RequestInit = {}, timeout = REQUEST_TIMEOUT_MS): Promise<unknown> {
    const response = await this.fetcher(`/api/v1/update${path}`, {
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

  private post(path: string, data: unknown, timeout?: number): Promise<unknown> {
    return this.call(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) }, timeout);
  }

  async status(): Promise<UpdateStatus> {
    return parseStatus(await this.call(""));
  }

  /** The version that is already the newest, or null when a plan was made (it then shows in the status). */
  async check(component: Component): Promise<string | null> {
    const body = await this.post("/check", { component }, TRANSFER_TIMEOUT_MS);
    return isObject(body) && body.upToDate === true ? text(body.current) : null;
  }

  async upload(component: Component, file: Blob, signature: string): Promise<void> {
    await this.call(
      `/package?component=${component}`,
      { method: "POST", body: file, headers: { "content-type": "application/octet-stream", "x-nexuswave-signature": signature } },
      TRANSFER_TIMEOUT_MS,
    );
  }

  async apply(plan: string, confirm: string): Promise<void> {
    await this.post("/apply", { plan, confirm });
  }

  async rollback(component: Component, confirm: string): Promise<void> {
    await this.post("/rollback", { component, confirm });
  }
}
