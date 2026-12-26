<!-- =============================================================================
NEXUSWAVE-STUDIO
Copyright (C) JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
GPL-3.0-or-later - see LICENSE
============================================================================= -->

<p align="center">
  <img src="images/NEXUSWAVE_BANNER.svg" alt="NEXUSWAVE-STUDIO banner" width="100%">
</p>

# NEXUSWAVE-STUDIO

<p align="center">
  <b>English</b> |
  <a href="README_spa.md">Español</a> |
  <a href="README_deu.md">Deutsch</a> |
  <a href="README_fra.md">Français</a> |
  <a href="README_ita.md">Italiano</a> |
  <a href="README_jpn.md">日本語</a> |
  <a href="README_zho.md">简体中文</a> |
  <a href="README_por.md">Português</a>
</p>

### Web console of NEXUSWAVE

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-0284c7.svg" alt="License">
  <img src="https://img.shields.io/badge/Version-0.1.0-1d4ed8.svg" alt="Version">
  <img src="https://img.shields.io/badge/Maturity-scaffolding-94a3b8.svg" alt="Maturity">
</p>

---

**Where it stands:** version 0.1.0. So far there are the first pieces of the audio chain, optional accounts and updates that are off by default, tried only with automated tests and in simulation; the rest of the features below are planned. Nothing has been tried on real hardware.

| | |
|---|---|
| Tests | 152 (`node --test`) |

## Overview

NEXUSWAVE is a modular platform of nodes, subsystems and tools to generate, process, distribute, monitor and control analog FM broadcast. It works with MPX baseband; it does not generate or amplify RF.

The browser console to manage one or several nodes through the server. Nodes keep their autonomy. Today it shows the server state and the list of nodes. It also has an audio chain view, read from the server at an interval set in a settings file (five seconds by default, never below one second), with the values the server simulates labelled as simulated; its API errors carry the HTTP status and the server code. It has been opened only in a headless browser, to take the pictures below. With a server that asks for a read token, it asks the person for it and keeps it only in the memory of the page. It has an accounts panel (sign in with an optional second factor and, by role, manage accounts, read the audit log and save or restore an encrypted backup) and an updates panel for the administrator, which needs updates switched on in the server, where they are off by default. Colour themes are chosen in the header. The accounts and updates panels have not been tried in a browser against the server, and of the themes only the brand one has been seen. An RDS editor checks the settings of a station and saves them to a file; a signed in operator, technician or administrator can also send them to an RDS node through the server. Sending has not been tried with a real node. The editor also takes the programme type name, the country and language codes, the long programme name, RadioText Plus and a sequence of groups, and draws a preview of what was typed. It shows the active alarms and their history, with the title and action of each in the eight languages, and lets the roles that may do it acknowledge them. This panel has not been seen in a browser. A History area charts the readings the server keeps of each node, over 15 minutes to 30 days, with simulated values marked and a CSV download; tried with made-up and simulated readings only. It has a power timetable in a Transmitter area, an RDS editor with five profiles (Basic to Complete, and RDS2) and, from the Advanced one, the live texts of a node, an emission page with the switch to a reserve source on silence (off until switched on) and the emission log with CSV download, and the setting of how long the server keeps the history. All of it works on the simulation only and needs a NEXUSWAVE-SERVER with those routes. The Transmitter area also shows what the node of a transmitter reports, sends a power setpoint by hand and says what holds the power at zero, and the Emission area keeps a silence log with CSV download; tried with made-up node messages, not with a node. Its System area pairs a phone by QR and switches the discovery of the server on the local network, both off from the factory and changed by an administrator. The Transmitter area also warns when a power was limited to the maximum of the node, and no longer shows the power as held for a node whose report is old. Automated tests only; not tried with a phone. Its RDS editor also has, in the Complete profile, traffic messages (TMC) and emergency warnings (EWS), off by default: the server switches, a test or alarm that asks for confirmation, a notice on every area while it is on, its time limit and the warning log. Not checked against any receiver. An administrator can let operators start an emergency alarm or test from the console (off from the factory). Its Updates page can also upgrade the Debian packages of the machine and send signed firmware to a node, both off until switched on and tried in simulation only.

## Screenshots

<p align="center">
  <img src="docs/screenshots/studio-dark.png" alt="Console with its menu by areas and the readings at a glance, dark look (the default). Simulated data: the server's simulated chain and heartbeats from NEXUSWAVE-TEST." width="80%">
</p>

<p align="center"><em>Console with its menu by areas and the readings at a glance, dark look (the default). Simulated data: the server's simulated chain and heartbeats from NEXUSWAVE-TEST.</em></p>

<p align="center">
  <img src="docs/screenshots/studio-light.png" alt="The same screen in the light look, chosen in the header, with simulated data." width="80%">
</p>

<p align="center"><em>The same screen in the light look, chosen in the header, with simulated data.</em></p>

<p align="center">
  <img src="docs/screenshots/studio-phone.png" alt="At the width of a phone, with simulated data." width="40%">
</p>

<p align="center"><em>At the width of a phone, with simulated data.</em></p>

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="The sign-in screen of a server that asks who is reading." width="70%">
</p>

<p align="center"><em>The sign-in screen of a server that asks who is reading.</em></p>

<p align="center">
  <img src="docs/screenshots/area-chain.png" alt="The audio chain area: each node and the main and backup chain, simulated." width="70%">
</p>

<p align="center"><em>The audio chain area: each node and the main and backup chain, simulated.</em></p>

<p align="center">
  <img src="docs/screenshots/area-automation.png" alt="The automation area, with simulated levels. It only selects a source and a profile." width="70%">
</p>

<p align="center"><em>The automation area, with simulated levels. It only selects a source and a profile.</em></p>

<p align="center">
  <img src="docs/screenshots/area-orders.png" alt="Orders to nodes, in a group of their own at the end of the menu. Starting a transmitter is not offered." width="70%">
</p>

<p align="center"><em>Orders to nodes, in a group of their own at the end of the menu. Starting a transmitter is not offered.</em></p>

<p align="center">
  <img src="docs/screenshots/area-rds.png" alt="The RDS editor with made-up settings and the preview of what they say. It is a drawing of what was typed, not a reading of a receiver; nothing is sent." width="70%">
</p>

<p align="center"><em>The RDS editor with made-up settings and the preview of what they say. It is a drawing of what was typed, not a reading of a receiver; nothing is sent.</em></p>

<p align="center">
  <img src="docs/screenshots/area-history.png" alt="The history of the readings of a node, from the simulated audio chain of the server: every value is simulated." width="70%">
</p>

<p align="center"><em>The history of the readings of a node, from the simulated audio chain of the server: every value is simulated.</em></p>

<p align="center">
  <img src="docs/screenshots/area-emission.png" alt="Emission: the state of the sources, the silence log and the warning log, with simulated data." width="70%">
</p>

<p align="center"><em>Emission: the state of the sources, the silence log and the warning log, with simulated data.</em></p>

<p align="center">
  <img src="docs/screenshots/area-transmitter.png" alt="The transmitter area and its power timetable. The nodes are simulated; nothing is transmitted." width="70%">
</p>

<p align="center"><em>The transmitter area and its power timetable. The nodes are simulated; nothing is transmitted.</em></p>

<p align="center">
  <img src="docs/screenshots/area-system.png" alt="System: retention, pairing of a phone and the server, with the switches off from the factory." width="70%">
</p>

<p align="center"><em>System: retention, pairing of a phone and the server, with the switches off from the factory.</em></p>

<p align="center">
  <img src="docs/screenshots/area-help.png" alt="Help and about: versions and links." width="70%">
</p>

<p align="center"><em>Help and about: versions and links.</em></p>

<p align="center">
  <img src="docs/screenshots/accounts.png" alt="Accounts, backup and audit log, signed in as an administrator made for the capture. The times of the log are covered." width="70%">
</p>

<p align="center"><em>Accounts, backup and audit log, signed in as an administrator made for the capture. The times of the log are covered.</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="Turning on the second factor. The QR code and the secret are covered." width="70%">
</p>

<p align="center"><em>Turning on the second factor. The QR code and the secret are covered.</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="Recovery codes, shown only once (covered here)." width="70%">
</p>

<p align="center"><em>Recovery codes, shown only once (covered here).</em></p>

<p align="center">
  <img src="docs/screenshots/updates.png" alt="Updates against the simulator of the server: a release made up for the trial, verified and waiting." width="70%">
</p>

<p align="center"><em>Updates against the simulator of the server: a release made up for the trial, verified and waiting.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-nexuswave-light.png" alt="The light brand theme, with simulated data." width="70%">
</p>

<p align="center"><em>The light brand theme, with simulated data.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-forest.png" alt="The Forest theme, with simulated data." width="70%">
</p>

<p align="center"><em>The Forest theme, with simulated data.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="The dark high-contrast theme, with simulated data." width="70%">
</p>

<p align="center"><em>The dark high-contrast theme, with simulated data.</em></p>

## Project status

🟢 Done and verified · 🟡 Works, with known limits · 🟠 Partly done or not verified yet · 🔴 Not done

| Area | State | What it means here |
|---|---|---|
| Software | 🟠 | Partly written: the audio chain status, alarms, the read token, accounts and updates are written and tried only with tests and in simulation; other planned features are not written. |
| Tests | 🟠 | Automated tests with synthetic data and stand-ins; no real equipment, no real broker and no browser. |
| Hardware | 🔴 | Nothing has run on real hardware. |
| Documentation | 🟠 | Eight READMEs and first notes; it will grow with the code. |

## Planned scope

- Overview of the nodes and their health
- Configuration and commands with confirmation
- Eight languages and colour themes, light, dark and high contrast

## Architecture

<p align="center">
  <img src="images/architecture.svg" alt="NEXUSWAVE-STUDIO - Architecture" width="100%">
</p>

Main parts: Overview, Node list, API client.

## Repository structure

<p align="center">
  <img src="images/repository-structure.svg" alt="NEXUSWAVE-STUDIO - Repository structure" width="100%">
</p>

## Getting started

Clone the repository and run the check and the tests (Python 3.11 or newer; the other tools depend on the language of the repository):

```bash
git clone https://github.com/JuanenRac/NEXUSWAVE-STUDIO.git
cd NEXUSWAVE-STUDIO
python tools/nexuswave_ci_validate.py
python tools/nexuswave_project_tool.py build-test .
```

## Ground rules

- Nothing here is validated on real hardware; results come from documents, tests or simulators.
- Critical protections are physical or in an independent controller; no role or command overrides them, and every node keeps local autonomy.
- Use a dummy load or no RF stage on the bench and follow the law of your country.

## Related repositories

**NEXUSWAVE** is made of independent repositories. Each one has its own version, its own tests and its own README; this is the whole family:

* **[NEXUSWAVE-DOCS](https://github.com/JuanenRac/NEXUSWAVE-DOCS)** - Documentation, brand and README generator of NEXUSWAVE
* **[NEXUSWAVE-CORE](https://github.com/JuanenRac/NEXUSWAVE-CORE)** - Shared contracts, models and schemas of NEXUSWAVE
* **[NEXUSWAVE-API](https://github.com/JuanenRac/NEXUSWAVE-API)** - Versioned HTTP, WebSocket and MQTT contract of NEXUSWAVE
* **[NEXUSWAVE-SDK](https://github.com/JuanenRac/NEXUSWAVE-SDK)** - Client libraries of the NEXUSWAVE API
* **[NEXUSWAVE-TEST](https://github.com/JuanenRac/NEXUSWAVE-TEST)** - Simulators, conformance vectors and benches of NEXUSWAVE
* **[NEXUSWAVE-AUDIO-DSP](https://github.com/JuanenRac/NEXUSWAVE-AUDIO-DSP)** - Reusable DSP algorithms and the MPX and RDS engines
* **[NEXUSWAVE-FIRMWARE](https://github.com/JuanenRac/NEXUSWAVE-FIRMWARE)** - Common embedded software of the NEXUSWAVE nodes
* **[NEXUSWAVE-NODE-IP-MPX](https://github.com/JuanenRac/NEXUSWAVE-NODE-IP-MPX)** - IP audio to stereo MPX and RDS
* **[NEXUSWAVE-NODE-RDS](https://github.com/JuanenRac/NEXUSWAVE-NODE-RDS)** - RDS generation node
* **[NEXUSWAVE-NODE-AUDIO-PROCESSOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-AUDIO-PROCESSOR)** - Audio processing and source redundancy node
* **[NEXUSWAVE-NODE-MONITOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-MONITOR)** - Audio, MPX and RDS monitor and analyser
* **[NEXUSWAVE-NODE-TRANSMITTER-CONTROL](https://github.com/JuanenRac/NEXUSWAVE-NODE-TRANSMITTER-CONTROL)** - Transmitter telemetry, alarms and authorised control
* **[NEXUSWAVE-SERVER](https://github.com/JuanenRac/NEXUSWAVE-SERVER)** - API server of NEXUSWAVE
* **[NEXUSWAVE-NETWORK](https://github.com/JuanenRac/NEXUSWAVE-NETWORK)** - Transport, discovery and secure communication
* **[NEXUSWAVE-MONITORING](https://github.com/JuanenRac/NEXUSWAVE-MONITORING)** - Telemetry and alarm service of the server
* **[NEXUSWAVE-UI](https://github.com/JuanenRac/NEXUSWAVE-UI)** - Shared web components and design rules
* **NEXUSWAVE-STUDIO** (this repository) - Web console of NEXUSWAVE
* **[NEXUSWAVE-HMI-LOCAL](https://github.com/JuanenRac/NEXUSWAVE-HMI-LOCAL)** - Local touch screen of operation
* **[NEXUSWAVE-HARDWARE](https://github.com/JuanenRac/NEXUSWAVE-HARDWARE)** - Electronics, mechanics and analog MPX chain
* **[NEXUSWAVE-TOOLS](https://github.com/JuanenRac/NEXUSWAVE-TOOLS)** - Test, diagnosis and maintenance utilities
* **[NEXUSWAVE-UPDATER](https://github.com/JuanenRac/NEXUSWAVE-UPDATER)** - Installs and updates NEXUSWAVE on a computer
* **[NEXUSWAVE-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-ANDROID)** - Remote operation and monitoring on Android
* **[NEXUSWAVE-IOS](https://github.com/JuanenRac/NEXUSWAVE-IOS)** - Remote operation and monitoring on iPhone
* **[NEXUSWAVE-WATCH-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-WATCH-ANDROID)** - State and alarms on a Wear OS watch

## 👤 Author

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## License

GPL-3.0-or-later. See [LICENSE](LICENSE). Check the licences of third-party code before reusing it.
