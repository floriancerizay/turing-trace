# Configuration

All options are environment variables, or the options of `createApp` in `server.js`.

| Variable                  | Default  |                                                                             |
| ------------------------- | -------- | --------------------------------------------------------------------------- |
| `CAPTCHA_SECRET`          | random   | HMAC secret; without it, tokens in flight are lost at every restart         |
| `CAPTCHA_SECRET_PREVIOUS` | none     | old secrets still accepted during a rotation, comma-separated               |
| `MIN_SCORE`               | 60       | minimum score to accept                                                     |
| `ALLOWED_ORIGINS`         |          | sites allowed to load the widget, comma-separated                           |
| `RATE_LIMIT`              | 30       | requests per minute per IP on `/api/*`                                      |
| `FP_MAX`                  | 5        | validations of the same fingerprint in 10 minutes                           |
| `PASS_PER_IP`             | 10       | successful validations per IP in 10 minutes                                 |
| `STEP_UP_BITS`            | 4        | extra proof-of-work bits for the step-up check (4 bits = 16 times the work) |
| `STORE`                   | `memory` | `sqlite:./data/turing-trace.db` to keep state across restarts               |
| `ADMIN_TOKEN`             | none     | enables `GET /api/stats` and `admin.html`                                   |
| `OBSERVE`                 | off      | `1`: log decisions without blocking                                         |
| `SCORE_API`               | off      | `1`: expose `/api/score`; never in production (see [security](security.md)) |
| `TRUST_PROXY`             | none     | trusted proxy hops (`1`), `true`, or a list of addresses                    |
| `MAX_ENTRIES`             | 100000   | cap on each in-memory table                                                 |
| `PORT`                    | 3000     |                                                                             |

In production: `CAPTCHA_SECRET=$(openssl rand -hex 32) NODE_ENV=production npm start`.

## Observation mode

The default thresholds are estimates. They have not been measured on real visitors, and the touch rules have not been tried on real phones. Deploy with `OBSERVE=1` first.

The server computes and logs every decision but blocks nobody. `/api/verify` always accepts, with `observed: true`, and adds `wouldReject: true` when the visitor would have been refused. The pass token carries `observed`, so `siteverify` and the middleware do not reject on score. There is no step-up check in this mode.

`admin.html` shows a banner reminding you that its refusals are hypothetical. Remove `OBSERVE` once refusals are rare among visitors you know are legitimate. This mode protects nothing.

## Reverse proxy and IPs

Behind a proxy, set `TRUST_PROXY` (`1` for a single proxy). Otherwise every visitor has the proxy's IP, and the per-IP limits and token binding stop working. Without a proxy, leave it unset: visitors could otherwise pick their IP with `X-Forwarded-For`.

Limits count per IPv4 address, or per /64 prefix in IPv6, because an IPv6 attacker usually controls a whole /64.

## Secret rotation

1. Deploy with the new secret in `CAPTCHA_SECRET` and the old one in `CAPTCHA_SECRET_PREVIOUS`.
2. Wait at least 5 minutes, the lifetime of a pass token.
3. Remove `CAPTCHA_SECRET_PREVIOUS`.

Old secrets only verify; everything new is signed with the current one. Rotation only matters when state survives a restart (SQLite, or several instances on a shared store).

## Storage

By default, nonces, reputation and limits live in memory and are lost on restart. Each table is capped by `MAX_ENTRIES`, and the oldest entries go first.

`STORE=sqlite:…` keeps them in SQLite (`node:sqlite`, Node 22.13+), so a token already accepted stays refused after a restart. SQLite does not share state between instances. For that, implement the interface at the top of `lib/store.js`, for example with Redis (untested).

## Statistics

With `ADMIN_TOKEN`, `GET /api/stats` (header `Authorization: Bearer <token>`) and `admin.html` show the last 24 hours:

- acceptance rate;
- score distribution;
- the most triggered rules;
- the steps that reject the most.

Use them to tune `MIN_SCORE` and the weights.

The log keeps only the date, the decision, the score, the refusing step and the rule identifiers. It has no IP address, fingerprint or form content.

## Security headers

The server sends:

- a strict content security policy: no inline script or style, only its own files, plus `api.ipify.org` for the IP button;
- `X-Content-Type-Options`;
- `Referrer-Policy: no-referrer`;
- a ban on framing.

The policy does not affect the widget on other sites, because a policy applies to the document, not to the scripts it loads. `examples/site/` shows a policy for the embedding site: a nonce per response, and the Turing Trace server as the only external origin.
