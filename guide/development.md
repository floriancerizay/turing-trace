# Development

## Code layout

| Path                  |                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------ |
| `docs/js/device.js`   | device signals: WebGL, WebGPU, canvas, audio, fonts, Client Hints, voices, codecs and more |
| `docs/js/behavior.js` | mouse, touch, keystrokes, AI-agent signals                                                 |
| `docs/js/signals.js`  | signal summary and raw data attached to the token                                          |
| `docs/js/scoring.js`  | rules and weights, shared by browser and server                                            |
| `docs/js/verify.js`   | verification steps, shared by browser and server                                           |
| `docs/js/widget.js`   | the embeddable widget (built into `docs/dist/`)                                            |
| `docs/js/i18n.js`     | every text shown by the demo, in English                                                   |
| `lib/`                | tokens, reputation, storage, log, header checks, middleware                                |
| `redteam/`            | attacks and human gesture generators, also used by the tests                               |
| `examples/site/`      | a site that embeds the widget                                                              |

The shared modules (`scoring.js`, `verify.js`) contain no text. They return identifiers and parameters, and the page looks up the matching strings in `i18n.js`. `npm test` reports keys that are missing.

## Building the widget

`npm run build` bundles `docs/js/widget.js` with esbuild into `docs/dist/widget-<hash>.js`, along with `docs/dist/manifest.json` (file name and integrity hash). The output is committed, so the repository works without a build step. A test fails if the sources changed without a rebuild.

## Demo on GitHub Pages

`.github/workflows/pages.yml` publishes `docs/` on every push to `main`; in the repository's Pages settings, set the source to "GitHub Actions". Without a server, the page switches to demo mode: verification is simulated in the browser and protects nothing. To force a mode, add `?mode=demo` or `?mode=server` to the URL.

## Tests

```bash
npm test                                         # rules, tokens, storage, API, middleware, texts
CHROMIUM_PATH=/path/to/chrome npm run test:e2e   # real browser: demo, touch, widget, admin, CSP
```

In CI, `.github/workflows/ci.yml` installs Chromium and runs both suites.
