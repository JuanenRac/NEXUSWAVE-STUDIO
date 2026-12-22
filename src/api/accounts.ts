// NEXUSWAVE-STUDIO - signing in, the accounts, the audit log, backup and restore.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

export const ROLES = ["admin", "technician", "operator", "observer"] as const;
export type Role = (typeof ROLES)[number];
export const PASSWORD_MIN = 12;

export interface Session {
  token: string;
  name: string;
  role: Role;
  totp: boolean;
}

export interface Account {
  name: string;
  role: Role;
  totp: boolean;
}

export interface AuditEntry {
  at: string;
  actor: string | null;
  address: string;
  action: string;
  status: number;
  target: string | null;
}

/** Password hashing takes a moment on a small computer, and a backup is larger than a read. */
export const SLOW_TIMEOUT_MS = 60_000;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isRole = (value: unknown): value is Role => (ROLES as readonly unknown[]).includes(value);

export function parseSession(body: unknown): Session | null {
  if (!isObject(body) || !isRole(body.role) || typeof body.token !== "string" || typeof body.name !== "string") return null;
  return { token: body.token, name: body.name, role: body.role, totp: body.totp === true };
}

export function parseRecoveryCodes(body: unknown): string[] {
  const list = isObject(body) && Array.isArray(body.recovery_codes) ? body.recovery_codes : [];
  return list.filter((item): item is string => typeof item === "string");
}

export function parseAccounts(body: unknown): Account[] {
  const list = isObject(body) && Array.isArray(body.users) ? body.users : [];
  return list.flatMap((item: unknown) =>
    isObject(item) && typeof item.name === "string" && isRole(item.role) ? [{ name: item.name, role: item.role, totp: item.totp === true }] : []);
}

export function parseAudit(body: unknown): { persistent: boolean; entries: AuditEntry[] } {
  const list = isObject(body) && Array.isArray(body.entries) ? body.entries : [];
  const entries = list.flatMap((item: unknown) =>
    isObject(item) && typeof item.at === "string" && typeof item.action === "string" && typeof item.status === "number"
      ? [{
          at: item.at, action: item.action, status: item.status,
          actor: typeof item.actor === "string" ? item.actor : null,
          address: typeof item.address === "string" ? item.address : "",
          target: typeof item.target === "string" ? item.target : null,
        }]
      : []);
  return { persistent: isObject(body) && body.persistent === true, entries };
}

/** The calls of one caller: a session token, the administrator token or, to sign in, none. */
export class AccountApi {
  constructor(private readonly token: string | null = null, private readonly fetcher: typeof fetch = (input, init) => fetch(input, init)) {}

  private async call(method: string, path: string, data?: unknown): Promise<unknown> {
    const headers: Record<string, string> = {};
    if (this.token !== null) headers.authorization = `Bearer ${this.token}`;
    if (data !== undefined) headers["content-type"] = "application/json";
    const response = await this.fetcher(`/api/v1${path}`, {
      method, headers, signal: AbortSignal.timeout(data === undefined ? REQUEST_TIMEOUT_MS : SLOW_TIMEOUT_MS),
      body: data === undefined ? undefined : JSON.stringify(data),
    });
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      // the status is all there is
    }
    if (!response.ok) throw new ApiError(response.status, isObject(body) && typeof body.error === "string" ? body.error : "unknown");
    return body;
  }

  async login(name: string, password: string, code: string): Promise<Session> {
    const session = parseSession(await this.call("POST", "/login", code === "" ? { name, password } : { name, password, code }));
    if (session === null) throw new ApiError(502, "unknown");
    return session;
  }

  async logout(): Promise<void> {
    await this.call("POST", "/logout", {});
  }

  async changePassword(current: string, password: string): Promise<void> {
    await this.call("POST", "/me/password", { current, password });
  }

  async startSecondFactor(password: string): Promise<{ secret: string; uri: string }> {
    const body = await this.call("POST", "/me/2fa", { password });
    if (!isObject(body) || typeof body.secret !== "string" || typeof body.uri !== "string") throw new ApiError(502, "unknown");
    return { secret: body.secret, uri: body.uri };
  }

  /** The recovery codes, which the server answers only now. */
  async confirmSecondFactor(code: string): Promise<string[]> {
    return parseRecoveryCodes(await this.call("POST", "/me/2fa/confirm", { code }));
  }

  async renewRecoveryCodes(password: string): Promise<string[]> {
    return parseRecoveryCodes(await this.call("POST", "/me/2fa/recovery", { password }));
  }

  /** Null with a server that has no recovery codes. */
  async recoveryLeft(): Promise<number | null> {
    const body = await this.call("GET", "/me");
    return isObject(body) && typeof body.recovery_codes_left === "number" ? body.recovery_codes_left : null;
  }

  async stopSecondFactor(password: string): Promise<void> {
    await this.call("POST", "/me/2fa/disable", { password });
  }

  async accounts(): Promise<Account[]> {
    return parseAccounts(await this.call("GET", "/users"));
  }

  async add(name: string, password: string, role: Role): Promise<void> {
    await this.call("POST", "/users", { name, password, role });
  }

  async change(name: string, change: { role?: Role; password?: string; reset_2fa?: true }): Promise<void> {
    await this.call("PATCH", `/users/${encodeURIComponent(name)}`, change);
  }

  async remove(name: string): Promise<void> {
    await this.call("DELETE", `/users/${encodeURIComponent(name)}`);
  }

  async audit(): Promise<{ persistent: boolean; entries: AuditEntry[] }> {
    return parseAudit(await this.call("GET", "/audit?limit=100"));
  }

  backup(passphrase: string): Promise<unknown> {
    return this.call("POST", "/backup", { passphrase });
  }

  async restore(passphrase: string, backup: unknown, confirm: string): Promise<void> {
    await this.call("POST", "/restore", { passphrase, backup, confirm });
  }
}
