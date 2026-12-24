// NEXUSWAVE-STUDIO - browser tests: goes to an area through the menu of the console.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import type { Page } from "@playwright/test";

export type Area = "status" | "history" | "alarms" | "chain" | "automation" | "emission" | "transmitter" | "rds" | "accounts" | "updates" | "system" | "help" | "orders";

export const openArea = (page: Page, area: Area) => page.locator(`nav button[data-area="${area}"]`).click();
