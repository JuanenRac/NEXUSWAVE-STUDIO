# Screenshots

The pictures in `docs/screenshots/` are taken from the running software: the built console in a headless browser, served with a proxy to NEXUSWAVE-SERVER with `NEXUSWAVE_SIMULATE_CHAIN=1` and `NEXUSWAVE_SIMULATE_AUTOMATION=1`, with a temporary data folder and `NEXUSWAVE_UPDATE_SIMULATE=1`. The two nodes of the list come from the heartbeats that NEXUSWAVE-TEST prints; the script adds made-up readings of the network paths and of a transmitter. All the values are simulated.

| File | What it shows |
|---|---|
| `studio-dark.png` | Menu and readings at a glance, dark look (the default) |
| `studio-light.png` | The same, light look |
| `studio-phone.png` | The same at the width of a phone |
| `signal-path.png` | The path of the signal with the transmitter stage opened |
| `area-alarms.png` | The alarms counted by severity |
| `sign-in.png` | The sign-in screen of a server that asks who is reading |
| `area-emission.png`, `area-transmitter.png`, `area-system.png`, `area-help.png` | Emission, transmitter, system (pairing and server) and help with the versions |
| `area-chain.png`, `area-automation.png`, `area-orders.png` | The areas of the audio chain, the automation and the node orders |
| `area-rds.png`, `area-history.png` | The RDS editor with made-up settings and its preview; the history of the readings of the simulated chain |
| `accounts.png` | Accounts, backup and audit log of an administrator; the times of the log covered |
| `two-factor-setup.png` | Turning on the second factor; the QR code and the secret covered |
| `two-factor-recovery-codes.png` | The recovery codes, covered |
| `updates.png` | A release verified and waiting, played by the update simulator of the server |
| `theme-nexuswave-light.png`, `theme-forest.png`, `theme-contrast-dark.png` | Other themes |

The accounts, the password and the administrator token exist only during the run.

## Taking them again

Run the `Screenshots` workflow (by hand, or push a branch named `screenshots/*`), download the `screenshots` artifact and put the files in `docs/screenshots/`.

On a PC, with NEXUSWAVE-SERVER and NEXUSWAVE-TEST next to this repository:

```bash
(cd ../NEXUSWAVE-SERVER && npm ci)
npm ci
npm run build
npm install --no-save playwright@1.66.1
npx playwright install chromium
node tools/screenshots/capture.mjs
```

The texts of the pictures are written in `NEXUSWAVE-DOCS/tools/readme_src/screenshots.py`.
