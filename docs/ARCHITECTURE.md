# Architecture

A web page built with React and Vite. It has no server of its own and keeps no data: it reads and sends through NEXUSWAVE-SERVER, always to its own origin.

| Folder | Content |
|---|---|
| `src/api/` | the calls to the server: reading, accounts, system, updates |
| `src/views/` | the pages: overview, chain, accounts, system, updates, about |
| `src/theme/` | colour themes |
| `src/rds/` | settings of RDS: text form, rules, character table and texts |
| `src/locales/` | the eight languages |

Who serves the page decides how `/api` reaches the server: the development server of Vite, the nginx of the container or the HTTPS front of an installation.

## RDS editor

`views/Rds.tsx` edits the RDS settings of a station and saves them as a file of the form described in `docs/RDS.md` of NEXUSWAVE-NODE-RDS. It applies the rules of the node; both read `tests/vectors/station.rds` in their tests. It does not call the server and nothing is sent to a node.

## Alarms

`views/Alarms.tsx` shows `GET /api/v1/alarms`, read with the other data, and acknowledges with the session of an account that may. The titles and actions come from `src/alarms/catalogue.json`, a copy of the catalogue of NEXUSWAVE-CORE; a code that is not there is shown as it is.
