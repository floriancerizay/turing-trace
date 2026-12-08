// Textes de l'interface (anglais uniquement). Les modules partagés avec le serveur ne produisent que des identifiants et des
// paramètres ; tout le texte affiché vit ici.

const EN = {
  'meta.title': 'Turing Trace – invisible CAPTCHA',
  'meta.desc':
    'Invisible CAPTCHA demo: fingerprinting, behavioral biometrics and an explained legitimacy score.',
  h1: 'An invisible CAPTCHA, explained live',
  lead: 'No test to pass. It observes your browser and the way you interact, then computes a legitimacy score.',
  'lead.demo': 'Everything is computed here, in your browser.',
  'lead.server': 'Your browser computes the score; this server checks it again from the raw data.',
  'skip.test': 'Skip to the typing sample',
  'skip.form': 'Skip to the form',
  'mode.connecting': 'Connecting…',
  'mode.demo': 'Demo mode',
  'mode.server': 'Server mode',
  'note.demo': 'Verification simulated in your browser: no security value.',
  'note.server': 'This server checks everything again: signature, single use, recomputed score.',
  'note.insecure':
    'Insecure context: open the page over HTTPS or on localhost (crypto.subtle required).',
  'btn.bot': 'Bot',
  'btn.bot.title': 'Simulate a bot: straight mouse path and perfectly regular typing',
  'btn.headless': 'Headless browser',
  'btn.headless.title': 'Simulate a headless browser: webdriver, software GPU, 1 core',
  'btn.reset': 'Stop simulating',
  'btn.reset.title': 'Go back to your real browser and behavior (what you typed is kept)',
  'lang.label': 'Language',
  'sim.label': 'Simulate',
  'sim.note': 'Simulation on ({list}): the data shown is synthetic, not your browser.',
  'sim.bot': 'bot',
  'sim.agent': 'AI agent',
  'sim.headless': 'headless browser',
  'consumed.note':
    'The accepted request used your trajectory, and each one counts only once. Move or type to record a new one: the score climbs back.',
  loading: 'Analyzing your browser…',
  'hero.title': 'Legitimacy score:',
  'hero.desc':
    'Starts at 100. Every anomaly removes points. Below the threshold of <strong id="thrVal">60</strong>, the request is rejected. Move the mouse and type in the <a href="#typing">typing sample</a> to watch the card fill in.',
  'hero.desc.touch':
    'Starts at 100. Every anomaly removes points. Below the threshold of <strong id="thrVal">60</strong>, the request is rejected. Swipe, tap and type in the <a href="#typing">typing sample</a> to watch the card fill in.',
  'gauge.aria': 'Legitimacy score',
  'gauge.thr': 'threshold {n}',
  'why.title': 'Why this score?',
  'why.desc':
    'Triggered rules come first, with the points they cost. Open a line to read what it detects.',
  'why.hits': '{n} {n|anomaly|anomalies} · −{pts} points',
  'why.none': 'No anomaly: every check passed.',
  'why.passed': '{n} {n|check|checks} passed',
  'info.title': 'What the browser reveals',
  'info.more': 'Show {n} more {n|group|groups} of signals',
  'ip.btn': 'Show my public IP',
  'ip.note': 'Calls api.ipify.org only if you click.',
  'ip.loading': 'Requesting api.ipify.org…',
  'ip.ok': 'IP fetched through ipify, at your request.',
  'ip.fail': 'Cannot reach ipify (network or content blocker).',
  'ip.none': 'not requested',
  'beh.title': 'Behavioral biometrics',
  'mouse.title': 'Mouse trajectory',
  'mouse.title.touch': 'Touch trajectory',
  'mouse.aria': 'Pointer trajectory',
  'mouse.empty': 'Move the mouse over the page…',
  'mouse.empty.touch': 'Swipe across the page…',
  'mouse.legend':
    'Thick line: slow hand; thin line: fast hand. Variation = standard deviation ÷ mean: near 0, the movement is mechanical.',
  'mouse.stats':
    '{n} {n|point|points} · linearity {lin} (script ≥ 0.985) · jitter {jit} px (script < 0.05) · speed variation {cv} (script < 0.08)',
  'typing.title': 'Keystroke dynamics',
  'typing.label': 'Write a sentence, naturally',
  'typing.placeholder': 'Type here, naturally…',
  'keys.aria': 'Dwell and flight histogram',
  'keys.empty': 'Type a few keys…',
  'keys.legend': 'dwell (key held down)',
  'keys.legend2': 'flight (between two keys)',
  'keys.stats':
    '{n} {n|key|keys} · dwell {dw} ms, variation {dcv} · flight {fl} ms, variation {fcv} (script: both < 0.08)',
  'form.title': 'Protected form',
  'form.name': 'Name',
  'form.name.ph': 'Your name',
  'form.hint': 'The token goes into a hidden field automatically.',
  'form.hp': 'Do not fill',
  'btn.submit': 'Submit the card',
  'btn.replay': 'Replay the same token',
  'btn.forge': 'Forge score to 100',
  'btn.honey': 'Fill the trap',
  'atk.title': 'Try to cheat',
  'atk.desc':
    'Each attack sends the form the way a bot might. The verifier trace below shows the step that catches it.',
  'atk.replay': 'Sends the last token again. A nonce is valid only once.',
  'atk.forge':
    'Rewrites the score in the token to 100. The verifier recomputes it from the signals.',
  'atk.honey': 'Fills the hidden field that only bots see.',
  'res.ok': 'Request accepted (score {s})',
  'res.ko': 'Request rejected',
  'res.koAt': 'Request rejected · {reason}',
  'res.skipped': '{n} following {n|check|checks} not evaluated',
  'res.neterr':
    'The verification server cannot be reached. Check your connection, then send again.',
  'res.httperr':
    'The verification server answered with an error (HTTP {status}). Send again in a moment.',
  'hint.honeypot': 'Only a bot fills this invisible field. Send again without the trap.',
  'hint.decode': 'Reload the page to get a new token.',
  'hint.signature': 'This server did not issue the challenge. Reload the page.',
  'hint.replay': 'Each token works once. Send the form normally to get a fresh one.',
  'hint.freshness':
    'Wait a second after the page loads before sending, or reload the page if the token expired.',
  'hint.pow': 'Wait for the proof of work to finish, then send again.',
  'hint.behavior':
    'The raw behavior data does not match its summary. Reload the page and interact normally.',
  'hint.ua':
    'JavaScript reports a different User-Agent from the HTTP header: typical of a disguised browser.',
  'hint.headers':
    'The HTTP headers contradict the JavaScript signals: typical of an automated browser.',
  'hint.reputation': 'This profile or address was validated too often. Wait a few minutes.',
  'hint.score':
    'The score in the token does not match its signals: a forged score is always caught.',
  'hint.threshold': 'Move the mouse or type naturally in the typing sample, then submit again.',
  'hint.rate': 'Too many requests in a minute. Wait a moment, then send again.',
  'token.title': 'The token, decoded live',
  'token.desc': 'This is what travels in the hidden field: JSON encoded in base64url.',
  'pow.running': 'Proof of work in progress… ({n} attempts)',
  'pow.done': 'Proof of work solved: {n} attempts in {ms} ms.',
  'token.items':
    "<li><strong>nonce</strong>: random challenge identifier, valid <em>only once</em> (anti-replay).</li><li><strong>ts</strong>: issue timestamp. Too recent (&lt; 2 s) or too old (&gt; 120 s): rejected.</li><li><strong>csig</strong>: the server's signature of the challenge (HMAC-SHA256 with a secret). A token forged from scratch does not pass.</li><li><strong>pow</strong>: solution of the SHA-256 puzzle imposed on the browser.</li><li><strong>score</strong> and <strong>signals</strong>: what the browser claims. The server <em>recomputes</em> the score from the signals and rejects any gap above 15 points.</li>",
  'token.size': 'Size: {n} characters.',
  'lab.tab': 'Lab',
  'lab.title': 'Lab mode',
  'lab.close': 'Close the panel',
  'lab.score': 'Score',
  'lab.desc':
    "Change each penalty's weight and the rejection threshold: the score is recomputed live. A threshold too high blocks legitimate humans (false positives); too low lets bots through.",
  'lab.thr': 'Rejection threshold:',
  'lab.reset': 'Reset weights',
  'how.title': 'How it works',
  'how.html':
    '<ol><li><strong>Collection</strong>: WebGL GPU, cores, memory, screen refresh rate, canvas rendering, audio, fonts, automation indicators.</li><li><strong>Behavior</strong>: a human mouse trembles, accelerates and curves; a script goes straight at constant speed. Same for typing rhythm.</li><li><strong>AI agents</strong>: a browser agent driven by a language model teleports the cursor to element centers and inserts text without typing.</li><li><strong>Consistency</strong>: a fake profile contradicts itself (Windows UA on a Linux platform, mobile without touch…).</li><li><strong>Proof of work</strong>: a light computation makes mass attacks costly.</li><li><strong>Token</strong>: signed challenge, single use, expiring, verified server-side with honeypot and score recomputation.</li></ol><h3>What the system cannot do</h3><p>Any signal computed in the browser can be forged by an attacker who understands the protocol. Server-side recomputation, nonces and proof of work raise the cost of the attack without making it impossible: it is defense in depth, not a guarantee.</p>',
  'how.demo':
    '<p>On this page, verification is <strong>simulated in your browser</strong> and has no security value; real verification is done by the repository\'s Express server.</p><h3>Privacy</h3><p>No data leaves this page. Only the "Show my public IP" button calls a third-party service (ipify), at your request. Fingerprints are identifying information: in production, inform your visitors (GDPR / ePrivacy) and keep only the score.</p>',
  'how.server':
    '<p>On this page, verification is real: this server checks the signature, the nonce and the proof of work, and recomputes the score from the raw data.</p><h3>Privacy</h3><p>When you send the form, the token (signals plus raw mouse and keyboard data) goes to this server to be checked. Its decision log keeps no IP address, fingerprint or form content; to spot cloned profiles and bursts, it counts validations per fingerprint hash and per IP over 10 minutes. The "Show my public IP" button calls a third-party service (ipify), at your request. In production, inform your visitors (GDPR / ePrivacy).</p>',
  'how.a11y':
    '<h3>Accessibility</h3><p>A keyboard-only or screen-reader user generates no mouse movement. The matching penalty is deliberately light (10 points), and no visual test is imposed.</p>',
  'int.title': 'Protect your own form',
  'int.desc':
    'Mark the form and load the widget from your Turing Trace server. Your backend then checks the pass token with the middleware or <code>/api/siteverify</code>.',
  'int.guide': 'Read the integration guide',
  'int.guide.href': 'https://github.com/floriancerizay/turing-trace/blob/main/guide/integration.md',
  'int.repo': 'Source code on GitHub',
  'card.title': 'Browser record card',
  'card.no': 'No.',
  'card.chars': 'Characteristics',
  'card.trace': 'Hand trace',
  'card.prints': 'Browser fingerprints',
  'card.obs': 'Observations',
  'card.specimen': 'Typing sample',
  'card.scale': 'Scale',
  'card.decision': "Verifier's decision",
  'card.annex': 'Annexes',
  'card.render': 'Rendering',
  'freeze.at': 'recorded at {t}',
  'state.legend': 'Reading the card',
  'state.measured': 'measured',
  'state.inferred': 'inferred',
  'state.na': 'unavailable',
  'freeze.btn': 'Freeze the card',
  'freeze.title': 'Stop updating the values on screen to read them calmly',
  'freeze.note':
    'Card frozen: the values no longer move, and submitting sends this frozen state. Simulations are locked until you unfreeze.',
  'stamp.sim': 'Simulated data',
  'stamp.frozen': 'Frozen',
  'sheets.title': 'Beyond the card',
  'hint.threshold.sim': 'A simulation is on: stop it, then submit again.',
  'hint.threshold.behavior':
    'Most of the points were lost on behavior: move the mouse and type naturally in the typing sample, then submit again.',
  'hint.threshold.machine':
    'Most of the points were lost on signals from your machine ({list}). Behaving differently will not change them: it is a limit of this system, not a fault on your side.',
  'fp.note':
    'Human and still rejected? This system can be wrong. <a href="#h-how">See its limits</a>.',
  'fp.card':
    'Your card says “probably a bot” and you are human? Some machines look like bots (virtual machine, software GPU, no speech voices). <a href="#h-how">See the limits</a>.',
  'form.hint.server':
    'Submitting sends your signals and your raw mouse and keyboard movements to this server for checking. Nothing that identifies you is kept. <a href="#h-how">Privacy</a>',
  'form.hint.demo': 'Nothing leaves this page: the verification runs in your browser.',
  'why.floor': ' (the score stops at 0)',
  'stamp.k': 'Legitimacy score',
  'atk.replay.off': 'Submit the card once first: there is no token to replay yet.',
  'form.name.help': 'Example field, like on a real form. It does not count in the score.',
  'decision.ok': 'Accepted',
  'decision.ko': 'Rejected',
  'decision.meta': 'Card No. {no} · {t}',
  'decision.stale': 'The card has changed since this decision.',
  'decision.clear': 'Clear the decision',
  'decision.trace': "Verifier's trace ({n} {n|step|steps})",
  'bar.decision.ok': 'accepted',
  'bar.decision.ko': 'rejected',
  'bar.decision': 'Last decision:',
  'sim.desc.bot': 'straight path, perfectly regular typing',
  'sim.desc.agent': 'cursor teleported to element centers, text inserted without typing',
  'sim.desc.headless': 'webdriver flag, software GPU, 1 core',
  'freeze.btn.on': 'Unfreeze the card',
  'clear.btn': 'Clear my trace',
  'clear.title':
    'Erase your recorded movements and keystrokes to start a clean sample (your text stays)',
  'stamp.frozenAt': 'Frozen · {t}',
  'annex.desc':
    'Secondary signal groups. A group that carries an anomaly is unfolded automatically.',
  'lab.now': '−{n} now',
  'lab.hits': 'Triggered now',
  footer: 'Turing Trace · educational demo · MIT license',

  'v.human': 'Probably human',
  'v.suspect': 'Uncertain, but accepted',
  'v.bot': 'Probably a bot',
  yes: 'yes',
  no: 'no',
  na: 'n/a',
  unavailable: 'unavailable',
  none: 'none',
  notYet: 'not yet',

  // tiles
  't.system': 'System',
  't.gpu': 'GPU (WebGL)',
  't.hw': 'Hardware',
  't.fp': 'Fingerprints',
  't.auto': 'Automation',
  't.attn': 'Interaction',
  'i.os': 'OS',
  'i.browser': 'Browser',
  'i.platform': 'Platform',
  'i.langs': 'Languages',
  'i.tz': 'Time zone',
  'i.screen': 'Screen',
  'i.ip': 'Public IP',
  'i.renderer': 'Renderer',
  'i.vendor': 'Vendor',
  'i.swgpu': 'Software rendering',
  'i.swgpu.yes': 'yes (SwiftShader / llvmpipe)',
  'i.cores': 'Logical cores',
  'i.mem': 'Estimated memory',
  'i.mem.na': 'not exposed (Firefox, Safari)',
  'i.hz': 'Screen refresh rate',
  'i.touch': 'Touch points',
  'i.canvas': 'Canvas',
  'i.canvas.alt': 'Canvas test drawing',
  'i.audio': 'Audio',
  'i.fonts': 'Detected fonts',
  'i.webdriver': 'navigator.webdriver',
  'i.headless': '"Headless" UA',
  'i.math': 'Native Math.random',
  'i.globals': 'Automation globals',
  'i.incons': 'Inconsistencies',
  'i.focus': 'Focus → 1st key',
  'i.blurs': 'Focus losses',
  'i.scrolls': 'Scrolls',

  // groups
  'g.automation': 'Automation',
  'g.hardware': 'Hardware',
  'g.coherence': 'Consistency',
  'g.behavior': 'Behavior',
  'g.pow': 'Proof of work',

  // inconsistencies
  'inc.ua_platform': 'UA {a} / platform {b}',
  'inc.mobile_no_touch': 'mobile UA without touch screen',
  'inc.zero_window': 'zero-size window',
  'inc.chrome_no_chrome': 'Chrome UA without window.chrome',
  'inc.lang_not_in_list': 'language ∉ languages',
  'inc.dpr_zero': 'devicePixelRatio is zero',

  // rules
  'rl.webdriver': 'navigator.webdriver',
  're.webdriver':
    'Selenium, Puppeteer and Playwright set this flag to true by default. A normal browser never does.',
  'rd.webdriver': 'navigator.webdriver = true',
  'rl.headless_ua': '"Headless" User-Agent',
  're.headless_ua':
    'Headless Chrome announces "HeadlessChrome" in its User-Agent unless someone hides it.',
  'rd.headless_ua': 'UA = {ua}',
  'rl.automation_globals': 'Automation globals',
  're.automation_globals':
    'PhantomJS, Nightmare, Selenium and others leave recognizable global variables behind.',
  'rd.automation_globals': '{list}',
  'rl.math_tampered': 'Math.random tampered',
  're.math_tampered':
    'Native functions print "[native code]". A rewritten function (to freeze or bias randomness) loses that signature.',
  'rd.math_tampered': 'Math.random is no longer native',
  'rl.untrusted_events': 'Synthetic events',
  're.untrusted_events':
    'Events created by a script (dispatchEvent) have isTrusted = false. Real device events have isTrusted = true.',
  'rd.untrusted_events': '{n} untrusted event(s)',
  'rl.software_gpu': 'Software GPU',
  're.software_gpu':
    'SwiftShader, llvmpipe or "Software Renderer" reveal a browser running without a graphics card: servers, containers, headless environments.',
  'rd.software_gpu': 'Renderer = {renderer}',
  'rl.no_webgl': 'WebGL unavailable',
  're.no_webgl': 'Almost every desktop and mobile browser supports WebGL. Its absence is unusual.',
  'rd.no_webgl': 'No WebGL context',
  'rl.canvas_blank': 'Blank canvas rendering',
  're.canvas_blank':
    'If the test drawing comes back blank or uniform, the canvas is blocked or faked.',
  'rd.canvas_blank': 'Uniform or blank canvas',
  'rl.low_cores': 'Single logical core',
  're.low_cores':
    'Real machines almost always have at least 2 cores. Many cheap containers and VMs expose only one.',
  'rd.low_cores': '{n} core',
  'rl.refresh_odd': 'Unlikely screen refresh rate',
  're.refresh_odd':
    'A real screen runs between 30 and 360 Hz. A value outside that range points to a simulated clock.',
  'rd.refresh_odd': '{hz} Hz',
  'rl.inconsistent_signals': 'Contradictory signals',
  're.inconsistent_signals':
    'A fake profile often gives itself away through contradictions: a Windows UA on a Linux platform, a mobile without touch screen, a zero-size window.',
  'rd.inconsistent_signals': '{list}',
  'rl.languages_empty': 'No language declared',
  're.languages_empty':
    'Every browser declares at least one language. An empty list is typical of automated environments.',
  'rd.languages_empty': 'navigator.languages = []',
  'rl.mouse_none': 'No pointer interaction',
  're.mouse_none':
    'No mouse movement or touch. Light penalty, because keyboard-only use is legitimate (accessibility).',
  'rd.mouse_none': '0 movement observed',
  'rl.mouse_linear': 'Straight trajectory',
  're.mouse_linear':
    'Ratio of direct distance to path length. A hand draws curves; a script goes straight to the point (ratio close to 1).',
  'rd.mouse_linear': 'linearity = {v}',
  'rl.mouse_no_jitter': 'No tremor',
  're.mouse_no_jitter':
    'A human hand deviates by a few tenths of a pixel around its ideal path. Zero deviation reveals a computed trajectory.',
  'rd.mouse_no_jitter': 'jitter = {v} px',
  'rl.mouse_constant_speed': 'Constant speed',
  're.mouse_constant_speed':
    'A human accelerates then slows down. An almost constant speed (low coefficient of variation) is mechanical.',
  'rd.mouse_constant_speed': 'speed CV = {v}',
  'rl.mouse_regular_timing': 'Metronomic event cadence',
  're.mouse_regular_timing':
    'Events from a real mouse arrive at irregular intervals. Nearly identical intervals come from a script loop.',
  'rd.mouse_regular_timing': 'interval CV = {v}',
  'rl.keys_regular': 'Too-regular typing',
  're.keys_regular':
    'Dwell (key held down) and flight (between two keys) naturally vary by 20 to 40%. Nearly identical values come from a script.',
  'rd.keys_regular': 'dwell CV = {dwell}, flight CV = {flight}',
  'rl.keys_superhuman': 'Superhuman typing',
  're.keys_superhuman':
    'Less than 25 ms on average between successive key presses exceeds human capability (even the fastest typists stay above 60 ms): the input is injected.',
  'rd.keys_superhuman': 'average gap between presses = {v} ms',
  'rl.keys_pasted': 'Pasted text',
  're.keys_pasted': 'Text pasted into the field produces no analyzable typing dynamics.',
  'rd.keys_pasted': 'paste event detected',
  'rl.instant_typing': 'Typing right after focus',
  're.instant_typing':
    'A human takes at least 100 to 200 ms between the field getting focus and the first key. A script types within a millisecond.',
  'rd.instant_typing': '{ms} ms after focus',
  'rl.pow_missing': 'Proof of work missing',
  're.pow_missing':
    'The browser must solve a small SHA-256 puzzle (a few hundred milliseconds). Imperceptible for a human, but costly for a bot sending thousands of requests.',
  'rd.pow_missing': 'not solved',

  // verification steps
  'step.honeypot': 'Honeypot field empty',
  'sd.honeypot.empty': 'empty',
  'sd.honeypot.filled': 'the invisible field was filled: blind bot',
  'step.decode': 'Decodable token',
  'sd.decode.valid': 'valid JSON',
  'sd.decode.malformed': 'token missing or malformed',
  'step.signature': 'Valid challenge signature',
  'sd.signature.ok': 'signature matches',
  'sd.signature.bad':
    'invalid signature: forged token, or token solved on another device and relayed',
  'step.replay': 'Single-use token (anti-replay)',
  'sd.replay.consumed': 'nonce consumed',
  'sd.replay.reused': 'unknown or already used nonce: replay',
  'step.freshness': 'Token freshness',
  'sd.freshness.age': '{age} s',
  'sd.freshness.tooFast': '{ms} ms: submitted too fast (< {min} ms)',
  'sd.freshness.expired': '{age} s: token expired (> {max} s)',
  'step.pow': 'SHA-256 proof of work',
  'sd.pow.none': 'no proof provided',
  'sd.pow.ok': '{bits} zero bits (≥ {need})',
  'sd.pow.low': '{bits} zero bits (< {need})',
  'step.ua': 'User-Agent matches the HTTP header',
  'sd.ua.na': 'not applicable (demo mode)',
  'sd.ua.same': 'identical',
  'sd.ua.diff': 'the declared UA differs from the real header',
  'step.score': 'Score recomputed by the verifier',
  'sd.score.ok': 'recomputed score = {score} (client: {client})',
  'sd.score.mismatch': 'client score {client} inconsistent with recomputed {score}',
  'step.threshold': 'Score ≥ threshold of {min}',
  'sd.threshold.ok': '{score} ≥ {min}',
  'sd.threshold.low': '{score} < {min}',
  'step.rate': 'Rate limit',
  'sd.rate.limit': 'too many requests',
  'sd.skipped': 'not evaluated',
  'btn.agent': 'AI agent',
  'btn.agent.title':
    'Simulate a browser AI agent: the cursor jumps to element centers, text is inserted without keystrokes, long thinking pauses',
  'st.ok': 'passed',
  'st.notApplicable': 'not applicable',
  'st.ko': 'failed',
  'st.na': 'not evaluated',
  'st.hit': 'triggered',
  'st.clear': 'clear',
  'g.agent': 'AI agent',
  'rl.mouse_teleport': 'Cursor teleports to targets',
  're.mouse_teleport':
    'A hand drags the cursor towards a button. A browser AI agent (computer use, Playwright click) makes it appear on the target at once, without any approach path.',
  'rd.mouse_teleport': '{n} of {c} clicks without approach',
  'rl.centered_clicks': 'Pixel-perfect centered clicks',
  're.centered_clicks':
    'People click somewhere on a button, rarely at its exact center. Automation tools aim at the geometric center.',
  'rd.centered_clicks': '{n} of {c} clicks within 1 px of the center',
  'rl.injected_text': 'Text without keystrokes',
  're.injected_text':
    'Characters appeared in the field without any key press: the value was injected (fill, insertText), as AI agents and form fillers do. Voice dictation does this too, hence a moderate weight.',
  'rd.injected_text': '{n} characters injected',
  'rl.permissions_mismatch': 'Inconsistent permissions',
  're.permissions_mismatch':
    'Notification.permission says "denied" while the Permissions API says "prompt": a well-known headless Chrome quirk.',
  'rd.permissions_mismatch': 'denied / prompt',
  'rl.no_voices': 'No speech voices',
  're.no_voices':
    'Desktop and mobile systems ship speech synthesis voices; containers and headless environments usually have none. Light weight: some Linux setups have none either.',
  'rd.no_voices': '0 voices',
  'inc.uach_platform': 'UA {a} / Client Hints {b}',
  'inc.pointer_touch': 'coarse pointer without touch screen',
  'inc.chrome_no_h264': 'Chrome UA without H.264 (Chromium automation build)',
  'step.reputation': 'Reputation (fingerprint and IP frequency)',
  'sd.reputation.na': 'not applicable (demo mode)',
  'sd.reputation.ok': 'fingerprint seen {fp}×, IP {ip}× in {win} min',
  'sd.reputation.fpBurst':
    'fingerprint already accepted {fp}× in {win} min (max {max}): same profile used in bulk',
  'sd.reputation.ipBurst': 'IP already validated {ip}× in {win} min (max {max})',
  't.uach': 'Client Hints',
  't.prefs': 'Preferences',
  't.net': 'Network',
  't.media': 'Media and input',
  't.store': 'Storage and APIs',
  'i.uach.platform': 'Platform',
  'i.uach.version': 'OS version',
  'i.uach.arch': 'Architecture',
  'i.uach.model': 'Model',
  'i.uach.brands': 'Brands',
  'i.uach.none': 'not supported (Firefox, Safari)',
  'i.webgpu': 'WebGPU',
  'i.voices': 'Speech voices',
  'i.perms': 'Notifications (permission / API)',
  'i.scheme': 'Color scheme',
  'i.motion': 'Reduced motion',
  'i.contrast': 'Contrast',
  'i.forced': 'Forced colors',
  'i.gamut': 'Color gamut',
  'i.hdr': 'HDR',
  'i.pointer': 'Pointer',
  'i.orientation': 'Orientation',
  'val.dark': 'dark',
  'val.light': 'light',
  'val.more': 'more',
  'val.less': 'less',
  'val.normal': 'no preference',
  'val.fine': 'fine (mouse)',
  'val.coarse': 'coarse (touch)',
  'val.none': 'none',
  'i.conn.type': 'Effective type',
  'i.conn.rtt': 'Latency (RTT)',
  'i.conn.down': 'Bandwidth',
  'i.conn.save': 'Data saver',
  'i.conn.none': 'not exposed (Firefox, Safari)',
  'i.devices': 'Media devices',
  'i.devices.fmt': '{mic} mic · {cam} camera · {spk} speaker',
  'i.keyboard': 'Keyboard layout',
  'i.codecs': 'Supported codecs',
  'i.gamepads': 'Gamepads',
  'i.quota': 'Storage quota',
  'i.private': 'Private browsing',
  'i.private.likely': 'likely (low quota)',
  'i.private.unlikely': 'unlikely',
  'i.clicks': 'Clicks (teleported / centered)',
  'i.injected': 'Injected characters',
  'step.headers': 'HTTP headers match the declared signals',
  'sd.headers.na': 'not applicable (demo mode)',
  'sd.headers.ok': 'consistent',
  'sd.headers.mismatch': '{list}',
  'hd.headless_brand': 'Sec-CH-UA header announces HeadlessChrome',
  'hd.hints_missing': 'JavaScript exposes Client Hints but the request carries none',
  'hd.platform': 'platform {a} in JavaScript, {b} in the header',
  'hd.brand_mismatch': 'brands {a} in JavaScript, {b} in the header',
  'hd.lang': 'language {a} in JavaScript, {b} in Accept-Language',
  'step.behavior': 'Behavior data matches the declared summary',
  'sd.behavior.ok':
    'summary recomputed from {n} mouse {n|point|points} and {k} key {k|event|events}',
  'sd.behavior.mismatch':
    'the declared {field} summary differs from the raw data it claims to describe',
  'sd.behavior.missing': 'a behavior summary was declared without the raw data to back it',
  'sd.behavior.invalid': 'raw behavior data is malformed',
  'sd.behavior.replay': 'this exact mouse trajectory was already accepted: replayed recording',
  'rl.touch_linear': 'Perfectly straight swipes',
  're.touch_linear':
    'A finger swipe wobbles slightly. Swipes that are perfectly straight, with no tremor at all, are computed, as when a script or an emulator injects touch events.',
  'rd.touch_linear': 'linearity = {lin}, jitter = {jit} px',
  'rl.touch_uniform_taps': 'Taps of identical duration',
  're.touch_uniform_taps':
    'A finger rests on the screen for a slightly different time at every tap. Several taps lasting exactly the same time come from a script.',
  'rd.touch_uniform_taps': '{n} taps, duration CV = {cv}',
  'rl.touch_no_contact_area': 'No contact area',
  're.touch_no_contact_area':
    'A real finger covers an area that changes from one point to the next. A contact radius that never changes suggests injected events. Light weight: some devices report a constant radius.',
  'rd.touch_no_contact_area': '{n} points with the same contact radius',
  'i.gestures': 'Touch (swipes / taps)',
  'touch.stats': '{s} {s|swipe|swipes} · {t} {t|tap|taps}',
  'adm.title': 'Decision statistics',
  'adm.metaTitle': 'Turing Trace – statistics',
  'adm.desc':
    'Aggregated from the server decision log: no IP address, fingerprint or form content is recorded.',
  'adm.guide': 'How to read these statistics',
  'adm.guide.href':
    'https://github.com/floriancerizay/turing-trace/blob/main/guide/configuration.md#observation-mode',
  'adm.token': 'Admin token',
  'adm.token.hint': 'The value of ADMIN_TOKEN on the server. Kept in this tab only.',
  'adm.load': 'Load',
  'adm.required': 'Enter the admin token (the value of ADMIN_TOKEN).',
  'adm.connected': 'Connected',
  'adm.refresh': 'Refresh',
  'adm.forget': 'Forget the token',
  'adm.updated': 'Last {h} hours · updated at {time}',
  'adm.loaded': '{n} {n|decision|decisions} loaded',
  'adm.stale': 'These figures date from {time}: the last refresh failed.',
  'adm.total': 'Decisions',
  'adm.refused': 'Refused',
  'adm.refusedObs': 'Would have been refused',
  'adm.accepted': 'Accepted',
  'adm.acceptedObs': 'Would have been accepted',
  'adm.share': '{p} of decisions',
  'adm.none': 'None.',
  'adm.empty':
    'No decisions in the last {h} hours. <a href="./">Send the demo form</a> to record one. With in-memory storage, restarting the server clears the log.',
  'adm.histogram': 'Score distribution',
  'adm.hist.desc':
    'Threshold {min}: below it, a request is refused. Between {low} and {max}, a visitor without automation signs gets an extra check instead.',
  'adm.hist.descObs': 'Threshold {min}: below it, a request would have been refused.',
  'adm.band.ok': 'accepted (≥ {min})',
  'adm.band.warn': 'extra check ({low}–{max})',
  'adm.band.bad': 'refused (< {low})',
  'adm.unscored': 'Refused before scoring',
  'adm.unscored.desc':
    'Trap filled, invalid signature, replayed or expired token…: refused before the score is computed.',
  'adm.rules': 'Most triggered rules',
  'adm.rules.desc': 'Share of decisions where the rule fired. Open a rule to read what it detects.',
  'adm.steps': 'Why requests are refused',
  'adm.col.label': 'Item',
  'adm.col.chart': 'Proportion',
  'adm.col.count': 'Count',
  'fail.honeypot': 'Trap field filled',
  'fail.decode': 'Token missing or malformed',
  'fail.signature': 'Invalid or forged challenge signature',
  'fail.replay': 'Token replayed',
  'fail.freshness': 'Token sent too fast or expired',
  'fail.pow': 'Proof of work missing or too weak',
  'fail.behavior': 'Behavior data inconsistent with its summary',
  'fail.ua': 'User-Agent differs from the HTTP header',
  'fail.headers': 'HTTP headers contradict the declared signals',
  'fail.reputation': 'Fingerprint or IP validated too often',
  'fail.score': 'Forged score (gap with the recomputation)',
  'fail.threshold': 'Score below the threshold ({min})',
  'fail.rate': 'Rate limit exceeded',
  'adm.e401': 'Wrong token. It is the value of ADMIN_TOKEN on the server.',
  'adm.e404':
    'Statistics are disabled on this server (ADMIN_TOKEN is not set), or this is the static demo.',
  'adm.e429': 'Too many requests. Wait a minute, then refresh.',
  'adm.e5xx': 'Server error (HTTP {status}). Check the server logs, then refresh.',
  'adm.eHttp': 'Unexpected answer from the server (HTTP {status}).',
  'adm.eNet': 'The server cannot be reached. Check that it is running, then refresh.',
  'adm.back': 'Back to the demo',
  'res.stepup': 'Borderline score: an extra check is running (about a second)…',
  'adm.observe':
    'Observation mode: decisions are logged but nobody is blocked; the refusals shown are what would have happened. When few legitimate visitors appear among them, remove OBSERVE=1 to start blocking.',
  'rl.touch_instant_taps': 'Instant taps',
  're.touch_instant_taps':
    'A finger stays on the screen at least a few tens of milliseconds per tap. Taps that last almost no time are injected events.',
  'rd.touch_instant_taps': '{n} taps, average duration {ms} ms',
};

export const DICT = { en: EN };
export const LANGS = ['en'];
// Interface en anglais uniquement.
const lang = 'en';
export const getLang = () => lang;

/** Nombres au format de la langue affichée (séparateur décimal, milliers). */
export function fmt(n, digits = 0) {
  return new Intl.NumberFormat(lang, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

/** Écran tactile sans souris : textes « glissez » plutôt que « bougez la souris » (clés suffixées .touch). */
const coarse = () => globalThis.matchMedia?.('(pointer: coarse)').matches ?? false;

// {n|singulier|pluriel} : forme choisie selon le paramètre n et les règles de pluriel de l'anglais.
const plural = (s, p) =>
  s.replace(/\{(\w+)\|([^|}]*)\|([^}]*)\}/g, (_, k, one, other) => {
    const n = Number(String(p?.[k] ?? '').replace(/[^\d.-]/g, ''));
    return new Intl.PluralRules(lang).select(n) === 'one' ? one : other;
  });

export function t(key, p) {
  const s = plural(EN[key] ?? key, p);
  return s.replace(/\{(\w+)\}/g, (_, k) => (p && p[k] != null ? p[k] : ''));
}

/** Applique les traductions aux éléments marqués data-i18n, data-i18n-html et data-i18n-attr="attr:clé,…". */
export function applyI18n(root = document) {
  document.documentElement.lang = lang;
  document.title = t(document.documentElement.dataset.titleKey || 'meta.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.desc'));
  // data-i18n-touch : la variante .touch remplace le texte sur un écran tactile.
  const keyOf = (el, k) => (el.hasAttribute('data-i18n-touch') && coarse() ? k + '.touch' : k);
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(keyOf(el, el.dataset.i18n));
  });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(keyOf(el, el.dataset.i18nHtml));
  });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(',').forEach((pair) => {
      const [a, k] = pair.split(':');
      el.setAttribute(a, t(k));
    });
  });
}
