# Architecture

A web page built with React and Vite. It has no server of its own and keeps no data: it reads and sends through NEXUSWAVE-SERVER, always to its own origin.

| Folder | Content |
|---|---|
| `src/api/` | the calls to the server: reading, accounts, system, updates |
| `src/views/` | the pages: overview, chain, accounts, system, updates, about |
| `src/theme/` | colour themes |
| `src/locales/` | the eight languages |

Who serves the page decides how `/api` reaches the server: the development server of Vite, the nginx of the container or the HTTPS front of an installation.

## Alarms

`views/Alarms.tsx` shows `GET /api/v1/alarms`, read with the other data, and acknowledges with the session of an account that may. The titles and actions come from `src/alarms/catalogue.json`, a copy of the catalogue of NEXUSWAVE-CORE; a code that is not there is shown as it is.
