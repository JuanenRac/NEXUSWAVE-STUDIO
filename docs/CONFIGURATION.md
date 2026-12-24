# Configuration

| Where | Setting | Default | Meaning |
|---|---|---|---|
| `src/studio.config.json` (build time) | `refreshMs` | 5000 | how often the server is asked |
| `src/studio.config.json` (build time) | `minRefreshMs` | 1000 | the fastest that is allowed; a bad `refreshMs` falls back to it |
| `src/studio.config.json` (build time) | `meterRefreshMs` | 500 | how often the chain is read while the level meters are on screen (250 at least) |
| environment of the container | `NEXUSWAVE_SERVER_UPSTREAM` | `server:18190` | where nginx passes `/api` |
| environment of the container | `NEXUSWAVE_LISTEN` | `80` | port, or address and port, where nginx listens |
| environment of the container | `NEXUSWAVE_PROXY_SOURCE` | `off` | local address of the connections of nginx to the server, see [INSTALL.md](INSTALL.md) |

In the browser only the names of the colour theme and of the language are stored. Tokens are asked for in the page; see [SECURITY_MODEL.md](SECURITY_MODEL.md).
