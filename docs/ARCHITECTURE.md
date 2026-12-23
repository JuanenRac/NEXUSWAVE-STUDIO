# Architecture

A web page built with React and Vite. It has no server of its own and keeps no data: it reads and sends through NEXUSWAVE-SERVER, always to its own origin.

| Folder | Content |
|---|---|
| `src/api/` | the calls to the server: reading, accounts, system, updates |
| `src/views/` | the pages: overview, chain, accounts, system, updates, about |
| `src/theme/` | colour themes |
| `src/locales/` | the eight languages |

Who serves the page decides how `/api` reaches the server: the development server of Vite, the nginx of the container or the HTTPS front of an installation.
