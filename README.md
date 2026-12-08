<img src="docs/logo.svg" alt="" width="96" height="96">

# Turing Trace

A CAPTCHA with no test to pass. The browser collects signals (hardware, mouse, touch and keyboard behavior, signs of automation) and turns them into a score from 0 to 100. An Express server checks everything again before accepting the form.

## Getting started

```bash
npm install
npm start          # http://localhost:3000
npm test
```

In production, set `CAPTCHA_SECRET`, plus `TRUST_PROXY` behind a reverse proxy. Start with `OBSERVE=1`: decisions are logged, nobody is blocked, and you can tune the thresholds on real traffic.

## Protecting a form

Mark the form and load the widget from your Turing Trace server. Then allow your site with `ALLOWED_ORIGINS=https://mysite.com`:

```html
<form method="post" action="/contact" data-turing-trace>...</form>
<script type="module" src="https://turing-trace.example.org/widget.js"></script>
```

On the backend, the middleware rejects requests without a valid token. It is not on npm: copy `lib/middleware.js`, a single file with no dependencies.

```js
import { requireHuman } from './middleware.js';

app.post(
  '/contact',
  express.urlencoded({ extended: false }),
  requireHuman({ verifyUrl: 'https://turing-trace.example.org/api/siteverify', minScore: 60 }),
  (req, res) => res.send(`Thanks (score ${req.turingTrace.score})`),
);
```

A complete example is in `examples/site/` (`npm run example`).

## Limits

Anything the browser computes can be forged by someone who has read the code. The server checks that the signals agree with each other, not that they are true. Fingerprints can identify a browser: inform your visitors and keep only the score.

## Guides

- [Configuration](guide/configuration.md): variables, proxy, secret rotation, storage, statistics
- [Integration](guide/integration.md): widget, events, outages, middleware, verification API
- [Verification](guide/verification.md): what the server checks, mobile, AI agents, step-up
- [Security](guide/security.md): what gets through, attack script, privacy, accessibility
- [Development](guide/development.md): code layout, widget build, demo, tests

MIT license (see `LICENSE`).
