// NEXUSWAVE-STUDIO - calendar and editing helpers of the automation panel.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { DAYS, type Day, type Entry, type Item, type Schedule } from "../api/automation";
import { ApiError } from "../api/client";
import type { AutomationTexts } from "./automationText";

/** The weekly entries of each day, by start time. An entry that passes midnight is listed on the day it starts. */
export function week(schedule: Schedule): { day: Day; entries: Entry[] }[] {
  return DAYS.map((day) => ({
    day,
    entries: schedule.entries.filter((entry) => entry.date === undefined && entry.days?.includes(day)).sort((a, b) => a.start.localeCompare(b.start)),
  }));
}

export function dated(schedule: Schedule): Entry[] {
  return schedule.entries
    .filter((entry) => entry.date !== undefined)
    .sort((a, b) => `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`));
}

/** 2027-01-04 was a Monday; the browser gives the name in the language. */
export function dayName(day: Day, language: string): string {
  return new Intl.DateTimeFormat(language, { weekday: "long", timeZone: "UTC" }).format(Date.UTC(2027, 0, 4 + DAYS.indexOf(day)));
}

export const nameOf = (items: Item[], id: string): string => items.find((item) => item.id === id)?.name || id;

/** A new identifier that none of the list uses: prefix-1, prefix-2... */
export function freeId(list: { id: string }[], prefix: string): string {
  let number = 1;
  while (list.some((item) => item.id === `${prefix}-${number}`)) number += 1;
  return `${prefix}-${number}`;
}

export function newEntry(schedule: Schedule): Entry {
  return { id: freeId(schedule.entries, "entry"), name: "", days: [...DAYS], start: "08:00", end: "09:00", ...schedule.default };
}

/** The sentence of a refused write. */
export function failureText(failure: unknown, texts: AutomationTexts): string {
  const status = failure instanceof ApiError ? failure.status : 0;
  if (status === 400) return texts.rejected;
  if (status === 409) return texts.conflict;
  if (status === 401 || status === 403) return texts.denied;
  return texts.failed;
}
