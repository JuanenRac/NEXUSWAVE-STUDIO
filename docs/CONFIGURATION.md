# Configuration

| Where | Setting | Default | Meaning |
|---|---|---|---|
| `src/studio.config.json` (build time) | `refreshMs` | 5000 | how often the server is asked |
| `src/studio.config.json` (build time) | `minRefreshMs` | 1000 | the fastest that is allowed; a bad `refreshMs` falls back to it |
| environment of the container | `NEXUSWAVE_SERVER_UPSTREAM` | `server:18190` | where nginx passes `/api` |

In the browser only the name of the colour theme is stored. Tokens are asked for in the page; see [SECURITY_MODEL.md](SECURITY_MODEL.md).
