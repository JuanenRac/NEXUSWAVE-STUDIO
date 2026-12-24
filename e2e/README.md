# End-to-end tests

Browser tests (Playwright) of Studio against NEXUSWAVE-SERVER as it is installed: the built console behind the HTTPS front of the server, with sign-in required and the audio chain, the automation and the updates simulated. No hardware and no secret is used; each test file starts its own server in a temporary folder.

| File | What it covers |
| --- | --- |
| `tests/accounts.e2e.ts` | First visit, first administrator, sign-in, roles, password, second factor with QR and recovery codes, backup and restore, nothing left on screen after signing out |
| `tests/panels.e2e.ts` | Alarms panel, manual override, saving the schedule and its history, RDS editor, system panel and log, help |
| `tests/monitoring.e2e.ts` | One alarm from end to end: NEXUSWAVE-MONITORING raises it from simulated readings, Studio shows it, it is acknowledged and cleared and the history keeps it (needs its checkout next to this one, or `NEXUSWAVE_MONITORING_DIR`, and Python) |
| `tests/operation.e2e.ts` | Simulated main and backup chain chosen by hand and returned, an order refused without an MQTT broker, no start of a transmitter offered |
| `tests/emission.e2e.ts` | Silence switch off until switched on, emission log with its CSV, hours of the history changed |
| `tests/rds_live.e2e.ts` | Profiles of the RDS editor; live texts of a node turned on, saved and previewed |
| `tests/power.e2e.ts` | Power timetable of a transmitter: off until on, under the maximum, the level asked and the profiles |
| `tests/updates.e2e.ts` | Check, install and go back on the simulated machine, with the confirmations |
| `tests/appearance.e2e.ts` | Themes, the eight languages, narrow and phone windows |

## In GitHub Actions

The workflow `Browser tests against the server` (`.github/workflows/e2e.yml`) runs them on every pull request and on `main`, with a fixed commit of NEXUSWAVE-SERVER and of NEXUSWAVE-MONITORING. A failed run keeps the traces for seven days.

## On a PC

Node.js 22 or newer and `openssl`, with NEXUSWAVE-SERVER next to this repository (or its folder in `NEXUSWAVE_SERVER_DIR`):

```sh
(cd ../NEXUSWAVE-SERVER && npm ci && npm run build)
npm ci && npm run build
cd e2e
npm ci
npm run install-browser
npm test
```

`NEXUSWAVE_E2E_CHANNEL=msedge` or `chrome` uses an installed browser instead of the downloaded Chromium.
