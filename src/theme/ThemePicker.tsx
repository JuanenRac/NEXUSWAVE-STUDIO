// NEXUSWAVE-STUDIO - the theme selector of the header: the shared one, remembering the choice.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Language } from "../locales/index";
import { ThemePicker as SharedThemePicker } from "../ui/theme/ThemePicker";
import { loadChoice, saveChoice } from "./store";

export function ThemePicker({ language }: { language: Language }) {
  return <SharedThemePicker language={language} load={loadChoice} save={saveChoice} />;
}
