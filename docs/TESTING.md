# Tests

```bash
npm ci
npm run typecheck
npm test
npm run build
```

The tests cover the calls to the server with stand-ins, the reading of answers, the themes and their contrast and the eight languages. They do not open a browser: the browser tests against the server are in [`e2e/`](../e2e/README.md) and run in GitHub Actions. [SCREENSHOTS.md](SCREENSHOTS.md) says how the pictures are taken.
