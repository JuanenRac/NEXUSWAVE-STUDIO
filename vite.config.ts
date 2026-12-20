// NEXUSWAVE-STUDIO - build settings. The development server forwards the API to a local NEXUSWAVE-SERVER.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: { host: "127.0.0.1", port: 5188, strictPort: true, proxy: { "/api": "http://127.0.0.1:18090" } },
});
