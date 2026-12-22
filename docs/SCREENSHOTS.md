# Screenshots

The pictures in `docs/screenshots/` are taken from the running software: the built console in a headless browser, served with a proxy to NEXUSWAVE-SERVER with `NEXUSWAVE_SIMULATE_CHAIN=1`. The two nodes of the list come from the heartbeats that NEXUSWAVE-TEST prints. All the values are simulated.

| File | What it shows |
|---|---|
| `studio-dark.png` | Node list and audio chain, dark look |
| `studio-light.png` | The same, light look |
| `studio-phone.png` | The same at the width of a phone |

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
