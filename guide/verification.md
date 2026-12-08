# What the server checks

`POST /api/verify` checks, in order:

1. the trap field is empty;
2. the challenge was signed by this server for this client (IP, User-Agent, language);
3. the challenge is unused;
4. it is between 2 seconds and 2 minutes old;
5. the proof of work is correct; its difficulty rises when one IP requests many challenges;
6. the declared behavior matches the raw data in the token, and this trajectory was not accepted before;
7. the declared User-Agent matches the request's;
8. the `Sec-CH-UA`, `Sec-CH-UA-Platform` and `Accept-Language` headers agree with the JavaScript;
9. the fingerprint and the IP have not been validated too often recently;
10. the score recomputed by the server is within 15 points of the one sent;
11. this score reaches `MIN_SCORE`.

## Behavior is recomputed (step 6)

The token carries the last 300 mouse points and the last 200 keyboard events. The server computes linearity, tremor and rhythm itself, so an invented summary is rejected.

Keys are not sent. Each key is replaced by its order of first appearance, so the typed text cannot be rebuilt, though you can still see which keystrokes repeat. Replay is detected only for a strictly identical trajectory. The widget clears its recording after each validation.

### Mobile

The last 12 touch gestures are attached and recomputed: up to 30 points each, with contact area and pressure. The server penalizes:

- a perfectly straight swipe with no tremor;
- taps of identical duration, or under 20 ms. Browsers that round their clocks heavily, such as Firefox with strict fingerprinting protection, can trigger this rule by mistake;
- a contact radius that never changes. This rule costs only 5 points and has not been checked on real devices.

Only real touch gestures lift the "no interaction" penalty. A touch flag declared by the page proves nothing.

### AI agents

A browser agent, such as computer use or Playwright `click` and `fill`, gives itself away in three ways:

- its cursor appears on the target with no trajectory;
- it clicks the exact center of elements;
- it inserts text without keystrokes.

Voice dictation also inserts text without keystrokes, so that rule has a moderate weight.

## HTTP headers against JavaScript (step 8)

A stealth script can rewrite `navigator.userAgentData`, but not the headers the browser engine builds. Firefox and Safari do not send Client Hints, so for them only the language is compared.

## Tokens bound to the client

The challenge signature includes the IP, User-Agent and language, and the pass token is bound to the IP. A CAPTCHA farm can have a human solve the challenge on another device, but that token fails when a bot relays it.

## Step-up check for borderline scores

If the score is between `MIN_SCORE - 20` and `MIN_SCORE`, and no automation rule fired, the server offers one new challenge with a heavier proof of work (`STEP_UP_BITS`). If the visitor solves it, the same behavior is accepted with the threshold lowered by 20 points.

This reduces false positives: virtual machines, voice dictation, keyboard navigation. It does not help detected robots, because the step-up challenge is signed as such, cannot pass as a normal one, and is offered only once.
