// NEXUSWAVE-STUDIO - entry point.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./ui/components.css";
import "./tokens.css";
import "./design.css";
import "./shell.css";
import "./instruments/instruments.css";
import "./visual/visual.css";
import "./visual/rich.css";
import { Splash } from "./visual/Splash";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <Splash />
    <App />
  </StrictMode>,
);
