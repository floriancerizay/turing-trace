# Security, limits and privacy

## Limits

Anything the browser computes can be forged by someone who has read the code. The server checks that the signals agree with each other, not that they are true. Signed challenges, proof of work and rate limits make attacks more expensive, not impossible.

Going further would take signals the browser cannot reach:

- a TLS fingerprint;
- IP reputation;
- behavior across a whole session;
- a statistical model trained on real traffic, to detect generated trajectories.

The default thresholds have not been measured on real visitors: deploy with `OBSERVE=1` first (see [configuration](configuration.md)).

## Testing your own instance

`redteam/attacks.mjs` replays increasingly careful attacks. It only targets localhost:

```bash
RATE_LIMIT=1000 SCORE_API=1 npm start
CHROMIUM_PATH=/path/to/chrome node redteam/attacks.mjs http://127.0.0.1:3000
```

`RATE_LIMIT=1000` keeps the rate limiter out of the way. `SCORE_API=1` enables the oracle that one of the attacks uses. Restart the server between runs, because reputation remembers earlier validations.

**Blocked:**

- naive bots;
- replay of a token or of an identical trajectory;
- forged scores and behavior summaries;
- headless browsers, even disguised in JavaScript;
- AI agents;
- tokens resold by CAPTCHA farms;
- mass submission of one fingerprint.

**Gets through:**

- a trajectory and typing rhythm generated without a browser, with plausible irregular curves;
- a recorded trajectory replayed with ±1 px of noise;
- using `/api/score` to learn which rules to avoid;
- a browser modified at the engine level, with simulated gestures.

`/api/score` returns the score breakdown without consuming the challenge. That is useful for testing, but it tells an attacker which rules to avoid, so it is off unless `SCORE_API=1`. Never enable it in production.

## Privacy

Fingerprints can identify a browser. Inform your visitors (GDPR, ePrivacy) and keep only the score. The decision log holds no personal data.

The demo contacts no third party, except ipify when you click "Show my public IP". The demo's fonts and Pico CSS, used by the admin page, are served from `docs/`, not from a CDN.

## Accessibility

There is no visual test. Not using a mouse costs only 10 points, so keyboard and screen-reader users are not penalized.
