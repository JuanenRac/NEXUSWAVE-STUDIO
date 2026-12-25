# Configuration

| Where | Setting | Default | Meaning |
|---|---|---|---|
| `src/studio.config.json` (build time) | `refreshMs` | 5000 | how often the server is asked |
| `src/studio.config.json` (build time) | `minRefreshMs` | 1000 | the fastest that is allowed; a bad `refreshMs` falls back to it |
| `src/studio.config.json` (build time) | `meterRefreshMs` | 250 | how often the chain is read while the level meters are on screen (250 at least) |
| environment of the container | `NEXUSWAVE_SERVER_UPSTREAM` | `server:18190` | where nginx passes `/api` |
| environment of the container | `NEXUSWAVE_LISTEN` | `80` | port, or address and port, where nginx listens |
| environment of the container | `NEXUSWAVE_PROXY_SOURCE` | `off` | local address of the connections of nginx to the server, see [INSTALL.md](INSTALL.md) |

In the browser only the names of the colour theme and of the language are stored. Tokens are asked for in the page; see [SECURITY_MODEL.md](SECURITY_MODEL.md).

## Meters and the frame

- **Level meters.** A VU needle (300 ms) beside a peak bar (fast attack, 20 dB in 1.7 s) with peak hold, a clip lamp and a scale in dBFS. Without readings they show none; computed readings carry the simulated mark.
- **VU needles** and **0 VU =** are on the meter itself: the needles can be switched off (on from the factory) and 0 VU set to -20, -18, -14, -12 or -9 dBFS (-18 from the factory). Both are kept in this browser.
- **Menu.** The arrow beside the logo folds the menu; the choice is kept in this browser.
