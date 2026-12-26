# Architecture

A web page built with React and Vite. It has no server of its own and keeps no data: it reads and sends through NEXUSWAVE-SERVER, always to its own origin.

| Folder | Content |
|---|---|
| `src/api/` | the calls to the server: reading, accounts, system, updates |
| `src/views/` | the menu of areas and their pages: readings at a glance, overview, chain, accounts, system, updates, about |
| `src/visual/` | the drawings: icons, cards, ring gauges, the path of the signal, the maps of the network paths and of the main and backup legs, the week timeline and their texts |
| `src/theme/` | the theme selector and where its choice is kept |
| `src/ui/` | copy of the shared components and themes of NEXUSWAVE-UI |
| `src/rds/` | settings of RDS: text form, rules, character table and texts |
| `src/locales/` | the eight languages |

Who serves the page decides how `/api` reaches the server: the development server of Vite, the nginx of the container or the HTTPS front of an installation.

## Shared components

The themes, the selectors of theme and language, the panels, the list of alarms and the online badge are those of NEXUSWAVE-UI. `src/ui/` is a copy, so the console builds on its own: change them in NEXUSWAVE-UI and run `python tools/sync_ui.py` with both folders side by side. A test refuses a copy edited here (`src/ui/ui.lock.json`); `python tools/sync_ui.py --check` says whether the copy is behind.

## Drawings

`src/visual/` turns readings into pictures and adds no data of its own: what a node does not report is shown as a dash, and simulated readings keep their mark. The path of the signal asks for the history of the online nodes every 10 seconds, only while its page is shown, to find the figures of a transmitter. The icons are drawn in the code (no external resources), the colours are the tokens of the theme, tables stay available folded under the cards, and the movement stops when the system asks for reduced motion.

## History

`views/History.tsx` reads `GET /api/v1/history` and `/api/v1/history/{node_id}` only while its area is shown, and draws one chart per reading (`views/historyChart.ts`); nothing is kept in the console.

## RDS editor

`views/Rds.tsx` edits the RDS settings of a station and saves them as a file of the form described in `docs/RDS.md` of NEXUSWAVE-NODE-RDS. It applies the rules of the node; both read `tests/vectors/station.rds` in their tests. A signed in operator, technician or administrator can also send that text to an RDS node (`POST /api/v1/nodes/{node_id}/rds` of NEXUSWAVE-SERVER), after choosing the node and confirming; the answer of the node is listed with the other orders. Not tried with a real node.

## Automation

`views/Automation.tsx` shows the audio automation of the server (`/api/v1/automation`): what is selected and why, a week calendar and the single dates, and the history. A signed in operator may override by hand and release; an administrator or technician edits the schedule (`views/ScheduleEditor.tsx`) and the server checks it. The texts are in `views/automationText.ts`. It only selects a source and a profile and never switches RF on. It needs the matching NEXUSWAVE-SERVER change, with its simulation on, and has not been seen in a browser.

## Alarms

`views/Alarms.tsx` shows `GET /api/v1/alarms`, read with the other data, and acknowledges with the session of an account that may. The titles and actions come from `src/alarms/catalogue.json`, a copy of the catalogue of NEXUSWAVE-CORE; a code that is not there takes the title and action the server sends in the language of the screen (`?lang=`), and else is shown as it is. The same panel sets the language of the alarm messages for screens that choose none (`/api/v1/alarm-settings`).
