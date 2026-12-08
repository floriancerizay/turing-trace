# Integration

Three lines on the page, one on the backend. To try the full example:

```bash
ALLOWED_ORIGINS=http://localhost:4000 npm start
npm run example    # http://localhost:4000
```

## The widget

```html
<form method="post" action="/contact" data-turing-trace>...</form>
<script type="module" src="https://turing-trace.example.org/widget.js"></script>
```

Allow your site with `ALLOWED_ORIGINS=https://mysite.com`. Without it, CORS blocks the widget, the form is sent without a token, and the middleware answers `missing-pass`. The server warns at startup when this variable is empty.

While the user fills in the form, the widget:

- records mouse, touch and keystrokes;
- adds a hidden trap field;
- prepares the challenge.

On submit, it gets the token verified, then sends the form with a hidden `turing_trace_pass` field. If your page sends its data in JavaScript, use `data-turing-trace="event"` and read `event.detail.pass` from `turing-trace:verified`.

### Pinning the version

The widget is a single file of about 25 KB, served at two addresses:

- `/widget.js` follows server updates and is cached for 5 minutes;
- `/dist/widget-<hash>.js` never changes and is cached for a year.

To pin it, copy `file` and `integrity` from `/dist/manifest.json`:

```html
<script
  type="module"
  src="https://turing-trace.example.org/dist/widget-c06b9faa4c.js"
  integrity="sha384-…"
  crossorigin="anonymous"
></script>
```

The browser then refuses a modified file. The cost: you update the name and hash at every release. With a content security policy, allow the Turing Trace origin in `script-src` and `connect-src`.

### Events

| Event                      | When                                                           |
| -------------------------- | -------------------------------------------------------------- |
| `turing-trace:verified`    | accepted (`detail.score`, `detail.pass`)                       |
| `turing-trace:rejected`    | refused; the form is not sent                                  |
| `turing-trace:stepup`      | borderline score; a step-up check of about a second is running |
| `turing-trace:unavailable` | the server does not answer, or takes more than 5 seconds       |

When the server is unavailable, the form is not sent by default. With `data-turing-trace-fallback="submit"`, it is sent without a token, and the backend decides (see `failOpen`).

## The Express middleware

The middleware is not published on npm. Either copy `lib/middleware.js`, a single file with no dependencies, or install the repository with `npm install github:<account>/turing-trace` and import `turing-trace/middleware`.

```js
import { requireHuman } from './middleware.js';

app.post(
  '/contact',
  express.urlencoded({ extended: false }),
  requireHuman({ verifyUrl: 'https://turing-trace.example.org/api/siteverify', minScore: 60 }),
  (req, res) => res.send(`Thanks (score ${req.turingTrace.score})`),
);
```

It reads the token from `turing_trace_pass` or from the `X-Turing-Trace-Pass` header. In observation mode it does not reject on score and sets `req.turingTrace.observed`.

Options:

- `minScore`, `field`, `timeoutMs`;
- `onReject(req, res, reason)`;
- `healthUrl`;
- `redeem(pass, ip)`, to replace the HTTP call when everything runs in one process.

**`failOpen: true`.** If the server does not answer, requests go through, marked `req.turingTrace.unverified`. A token that cannot be verified is accepted. A request without a token is accepted only if `GET /api/health` is also unreachable, so leaving out the token is not enough while the service is up. The trade-off: during an outage or an attack on the service, the site accepts unverified requests.

## Without the middleware

A pass token is valid for 5 minutes and usable once. Verify it from your server, never from the browser:

```bash
curl -X POST https://turing-trace.example.org/api/siteverify \
  -H 'Content-Type: application/json' \
  -d '{"pass": "...", "remoteip": "203.0.113.7"}'
```

The response is `{"success": true, "score": 87}` or `{"success": false, "error": "..."}`. The possible errors are `malformed`, `bad-signature`, `expired`, `already-used` and `ip-mismatch`. `remoteip` is optional; if you give it, it must match the IP that obtained the token.
