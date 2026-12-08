import { RULES, evaluate, verdict, DEFAULT_THRESHOLD } from './scoring.js';
import { collectFingerprint, fetchPublicIP } from './device.js';
import {
  Recorder,
  analyzeMouse,
  analyzeKeys,
  simulateBotMouse,
  simulateBotKeys,
  simulateBotTouch,
  simulateAgent,
} from './behavior.js';
import { getChallenge, solvePow, buildToken, demoDeps, resolveStepUp } from './token.js';
import { verifyToken, decodeToken, encodeToken, LIMITS } from './verify.js';
import { t, fmt, getLang, applyI18n } from './i18n.js';
import { behaviorOf, buildSignals as buildSignalsFrom, summarizeTouch } from './signals.js';

const $ = (s) => document.querySelector(s);
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const params = new URLSearchParams(location.search);
let mode = params.get('mode') || (location.hostname.endsWith('github.io') ? 'demo' : 'server');
let modeKnown = false; // tant que le premier défi n'a pas répondu, le mode réel est inconnu

const state = {
  fp: null,
  info: null,
  ip: null,
  sim: null, // { mouse, keys } : session de bot synthétique
  simKind: null, // 'bot' | 'agent' : simulation de comportement active
  consumed: false, // trajectoire consommée par une requête acceptée (serveur réel)
  overrides: {}, // signaux forcés (simulation headless)
  weights: {},
  threshold: DEFAULT_THRESHOLD,
  challenge: null,
  pow: null,
  powAttempts: 0,
  token: null,
  payload: null,
  lastForm: null,
  lastResult: null,
  ipStatus: 'ip.note',
};
const rec = new Recorder($('#typing'));
const demo = demoDeps(DEFAULT_THRESHOLD, state.weights);
let lastRulesKey = '',
  lastInfoKey = '',
  lastVersion = -1,
  dirty = true;

// ── Signaux ────────────────────────────────────────────────────────────────
function currentBehavior() {
  return behaviorOf(rec, state.sim);
}

function buildSignals(b, powSolved = !!state.pow) {
  return buildSignalsFrom(state.fp, rec, b, {
    sim: state.sim,
    overrides: state.overrides,
    powSolved,
  });
}

// Textes dérivés des paramètres neutres produits par scoring.js / verify.js
const incText = (code) => {
  const [k, a, b] = code.split('|');
  return t('inc.' + k, { a, b });
};
const ruleDetail = (it) => {
  const p = { ...it.params };
  // scoring.js tronque l'UA à 60 caractères : couper au dernier mot entier et le dire.
  if (typeof p.ua === 'string' && p.ua.length >= 60) p.ua = p.ua.replace(/[\s,;(]+\S*$/, '') + '…';
  if (p.codes) p.list = p.codes.map(incText).join(' · ');
  return t('rd.' + it.id, p);
};
const verdictLabel = (v) => t('v.' + v.key);

// ── Défi + preuve de travail ───────────────────────────────────────────────
async function newChallenge() {
  state.pow = null;
  state.powAttempts = 0;
  try {
    state.challenge = await getChallenge(mode);
  } catch {
    if (mode === 'server') mode = 'demo';
    state.challenge = await getChallenge('demo');
  }
  if (!modeKnown) {
    modeKnown = true;
    renderMode();
  }
  const ch = state.challenge;
  const t0 = performance.now();
  state.powPromise = solvePow(ch.nonce, ch.bits, (n) => {
    state.powAttempts = n;
    dirty = true;
  }).then((p) => {
    if (state.challenge !== ch) return null;
    state.pow = p;
    state.powMs = Math.round(performance.now() - t0);
    dirty = true;
    return p;
  });
  dirty = true;
}

// ── Rendu ──────────────────────────────────────────────────────────────────
function renderMode() {
  // Textes qui dépendent du mode : en mode serveur, les données partent bien vers l'API.
  const m = mode === 'server' ? 'server' : 'demo';
  $('#modeBadge').textContent = modeKnown ? t('mode.' + m) : t('mode.connecting');
  $('#modeNote').textContent = modeKnown ? t('note.' + m) : '';
  $('#modeBadge').parentElement.dataset.mode = modeKnown ? m : 'connecting';
  $('#lead').textContent = `${t('lead')} ${t('lead.' + m)}`;
  $('#howMode').innerHTML = t('how.' + m);
  // Ce qui part au serveur, dit à côté du bouton qui l'envoie.
  $('#formHint').innerHTML = modeKnown ? t('form.hint.' + m) : '';
}

const simActive = () => !!(state.simKind || Object.keys(state.overrides).length);

function renderGauge(res) {
  const v = verdict(res.score, state.threshold);
  const label = verdictLabel(v);
  const g = $('#gauge');
  g.value = res.score;
  g.className = v.key;
  $('#gaugeVal').textContent = res.score;
  $('#stamp').dataset.v = v.key;
  for (const id of ['#verdict', '#barVerdict', '#labVerdict']) {
    const el = $(id);
    el.textContent = label;
    el.className = 'verdict ' + v.key;
  }
  $('#barScore').textContent = res.score;
  $('#barScore').className = v.key; // coloré selon le verdict (le libellé est masqué sur petit écran)
  $('#labScore').textContent = res.score;
  $('#thrVal').textContent = state.threshold;
  // Repère du seuil sur la jauge (position posée par CSSOM : compatible avec la CSP sans style en ligne).
  $('#gaugeThr').style.left = state.threshold + '%';
  $('#gaugeThrLabel').textContent = t('gauge.thr', { n: state.threshold });
  // « Bot probable » sans simulation : dire tout de suite que le système peut se tromper sur un humain.
  $('#fpCard').hidden = !(v.key === 'bot' && !simActive());
}

function ruleLine(it) {
  return `<details class="rule${it.hit ? ' hit' : ''}" data-rule="${esc(it.id)}"><summary>
      <span class="sr">${esc(t(it.hit ? 'st.hit' : 'st.clear'))} :</span>
      <span class="name">${esc(t('rl.' + it.id))} <span class="det">${it.hit ? esc(ruleDetail(it)) : ''}</span></span>
      <span class="pts">${it.hit ? '−' + it.malus : '0'} / ${it.weight}</span></summary>
      <p>${esc(t('re.' + it.id))}</p></details>`;
}

function renderRules(res) {
  const key = JSON.stringify([
    getLang(),
    res.items.map((i) => [i.id, i.malus, i.params, i.weight]),
  ]);
  if (key === lastRulesKey) return;
  lastRulesKey = key;
  const box = $('#rules');
  // Garder ouvert ce que le visiteur a ouvert : le score se recalcule toutes les 400 ms.
  const open = new Set([...box.querySelectorAll('details[open]')].map((d) => d.dataset.rule));
  const hits = res.items.filter((i) => i.hit).sort((a, b) => b.malus - a.malus);
  const passed = res.items.filter((i) => !i.hit);
  const lost = hits.reduce((n, i) => n + i.malus, 0);
  // Anomalies groupées par famille (les plus coûteuses d'abord), avec leur sous-total.
  const families = [];
  for (const it of hits) {
    let f = families.find((x) => x.group === it.group);
    if (!f) families.push((f = { group: it.group, items: [], pts: 0 }));
    f.items.push(it);
    f.pts += it.malus;
  }
  const floor = lost > 100 ? t('why.floor') : '';
  let html = hits.length
    ? `<p class="rules-sum bad">${esc(t('why.hits', { n: hits.length, pts: lost }) + floor)}</p>` +
      families
        .map(
          (f) =>
            `<div class="grp grp-hit"><span>${esc(t('g.' + f.group))}</span><span>−${f.pts}</span></div>${f.items.map(ruleLine).join('')}`,
        )
        .join('')
    : `<p class="rules-sum ok">${esc(t('why.none'))}</p>`;
  let group = '',
    inner = '';
  for (const it of passed) {
    if (it.group !== group) {
      group = it.group;
      inner += `<div class="grp">${esc(t('g.' + group))}</div>`;
    }
    inner += ruleLine(it);
  }
  if (passed.length)
    html += `<details class="passed" data-rule="__passed"><summary>${esc(t('why.passed', { n: passed.length }))}</summary>${inner}</details>`;
  box.innerHTML = html;
  box.removeAttribute('aria-busy');
  for (const d of box.querySelectorAll('details')) if (open.has(d.dataset.rule)) d.open = true;
}

// Trois états de valeur : mesurée (par défaut), déduite ('inf') ou indisponible (détectée sur le texte affiché).
const NA_KEYS = [
  'na',
  'unavailable',
  'i.mem.na',
  'notYet',
  'ip.none',
  'i.uach.none',
  'i.conn.none',
];
function valueState(v, kind) {
  if (kind) return kind;
  const plain = String(v)
    .replace(/<[^>]*>/g, '')
    .trim();
  return plain === '–' || NA_KEYS.some((k) => plain === t(k)) ? 'na' : '';
}
/** Un groupe de valeurs : rendu différé, la fiche en répartit les lignes entre colonnes et annexes. */
const tile = (title, rows) => ({ title, rows });
function tileHtml({ title, rows }) {
  return `<div class="tile"><h4>${esc(title)}</h4><dl>${rows
    .map(([k, v, bad, kind]) => {
      const st = valueState(v, kind);
      const cls = [bad && 'flag-bad', st && 'v-' + (st === 'inf' ? 'i' : st)].filter(Boolean);
      const sr = bad ? `<span class="sr">${esc(t('st.hit'))} : </span>` : '';
      return `<div class="row"><dt>${esc(k)}</dt><dd class="${cls.join(' ')}">${sr}${v}</dd></div>`;
    })
    .join('')}</dl></div>`;
}
/** Sépare les lignes retenues sur la fiche (dans l'ordre donné) du reste, qui part en annexe. */
const pick = (x, idx) => [
  { title: x.title, rows: idx.map((i) => x.rows[i]) },
  { title: x.title, rows: x.rows.filter((_, i) => !idx.includes(i)) },
];

function renderInfo(b) {
  const s = state.fp,
    i = state.info;
  if (!s) return;
  const ag = state.sim?.agent ?? rec.agentStats();
  const touch = summarizeTouch(b.touch);
  const key = JSON.stringify([
    getLang(),
    s,
    i.fontList,
    state.ip,
    state.overrides,
    rec.focusToFirstKey,
    rec.blurs,
    rec.scrolls,
    ag,
    touch,
  ]);
  if (key === lastInfoKey) return;
  lastInfoKey = key;
  const s2 = { ...s, ...state.overrides };
  const yn = (b) => t(b ? 'yes' : 'no');
  const tiles = [
    tile(t('t.system'), [
      [t('i.os'), esc(i.os), false, 'inf'],
      [t('i.browser'), esc(i.browser), false, 'inf'],
      [t('i.platform'), esc(i.platform)],
      [t('i.langs'), esc(i.languages)],
      [t('i.tz'), esc(i.timezone)],
      [t('i.screen'), esc(i.screen)],
      [t('i.ip'), state.ip ? esc(state.ip) : `<span class="muted">${esc(t('ip.none'))}</span>`],
    ]),
    tile(t('t.gpu'), [
      [t('i.renderer'), esc(s2.gpuRenderer || t('unavailable')), s2.softwareGpu || s2.noWebgl],
      [t('i.vendor'), esc(i.gpuVendor || '–')],
      [t('i.swgpu'), s2.softwareGpu ? t('i.swgpu.yes') : t('no'), s2.softwareGpu, 'inf'],
    ]),
    tile(t('t.hw'), [
      [t('i.cores'), esc(s2.cores ?? t('na')), s2.cores != null && s2.cores <= 1],
      [t('i.mem'), s2.memory != null ? esc(s2.memory) + ' GB' : t('i.mem.na')],
      [t('i.hz'), s2.refreshHz ? esc(s2.refreshHz) + ' Hz' : t('na')],
      [t('i.touch'), esc(i.touchPoints)],
    ]),
    tile(t('t.fp'), [
      [
        t('i.canvas'),
        `<code>${esc(s.canvasHash || t('na'))}</code>` +
          (i.canvasUrl ? `<br><img alt="${esc(t('i.canvas.alt'))}" src="${i.canvasUrl}">` : ''),
        s.canvasBlank,
      ],
      [t('i.audio'), `<code>${esc(s.audioHash || t('na'))}</code>`],
      [t('i.fonts'), `${s.fonts} / 24`],
    ]),
    tile(t('t.auto'), [
      [t('i.webdriver'), String(!!s2.webdriver), s2.webdriver],
      [t('i.headless'), yn(s2.headlessUA), s2.headlessUA],
      [t('i.math'), s2.mathNative ? t('yes') : t('no').toUpperCase(), !s2.mathNative],
      [
        t('i.globals'),
        esc(s2.automationGlobals.join(', ') || t('none')),
        s2.automationGlobals.length,
      ],
      [
        t('i.incons'),
        esc(s2.inconsistencies.map(incText).join(' · ') || t('none')),
        s2.inconsistencies.length,
      ],
    ]),
    tile(t('t.attn'), [
      [t('i.focus'), rec.focusToFirstKey != null ? rec.focusToFirstKey + ' ms' : t('notYet')],
      [t('i.blurs'), esc(rec.blurs)],
      [t('i.scrolls'), esc(rec.scrolls)],
      [
        t('i.clicks'),
        `${ag.clicks} (${ag.teleports} / ${ag.centered})`,
        ag.clicks >= 2 && ag.teleports / ag.clicks >= 0.5,
      ],
      [t('i.injected'), esc(ag.injected), ag.injected >= 3],
      [t('i.gestures'), `${touch.strokes} / ${touch.taps}`],
    ]),
    tile(
      t('t.uach'),
      i.uach
        ? [
            [
              t('i.uach.platform'),
              esc(i.uach.platform),
              s2.inconsistencies.some((c) => c.startsWith('uach_platform')),
            ],
            [t('i.uach.version'), esc(i.uach.platformVersion || t('na'))],
            [
              t('i.uach.arch'),
              esc(
                [i.uach.architecture, i.uach.bitness && i.uach.bitness + ' bit']
                  .filter(Boolean)
                  .join(' · ') || t('na'),
              ),
            ],
            [t('i.uach.model'), esc(i.uach.model || '–')],
            [t('i.uach.brands'), esc(i.uach.brands.join(', ') || t('na'))],
          ]
        : [[t('i.uach.platform'), t('i.uach.none')]],
    ),
    tile(t('t.prefs'), [
      [t('i.scheme'), t('val.' + i.prefs.scheme)],
      [t('i.motion'), yn(i.prefs.reducedMotion)],
      [t('i.contrast'), t('val.' + i.prefs.contrast)],
      [t('i.forced'), yn(i.prefs.forcedColors)],
      [t('i.gamut'), esc(i.prefs.gamut || t('na'))],
      [t('i.hdr'), yn(i.prefs.hdr)],
      [t('i.pointer'), t('val.' + i.prefs.pointer)],
      [t('i.orientation'), esc(i.prefs.orientation || t('na'))],
    ]),
    tile(
      t('t.net'),
      i.conn
        ? [
            [t('i.conn.type'), esc(i.conn.type)],
            [t('i.conn.rtt'), esc(i.conn.rtt) + ' ms'],
            [t('i.conn.down'), esc(i.conn.downlink) + ' Mb/s'],
            [t('i.conn.save'), yn(i.conn.saveData)],
          ]
        : [[t('i.conn.type'), t('i.conn.none')]],
    ),
    tile(t('t.media'), [
      [t('i.devices'), i.devices ? t('i.devices.fmt', i.devices) : t('na')],
      [t('i.keyboard'), esc(i.layout || t('na'))],
      [
        t('i.codecs'),
        esc(i.codecs.join(', ') || t('none')),
        s2.inconsistencies.includes('chrome_no_h264'),
      ],
      [t('i.gamepads'), esc(i.gamepads ?? t('na'))],
      [t('i.voices'), esc(i.voices ?? t('na')), i.voices === 0],
    ]),
    tile(t('t.store'), [
      [t('i.quota'), i.storage ? esc(i.storage.quotaGB) + ' GB' : t('na')],
      [
        t('i.private'),
        i.storage
          ? t(i.storage.privateLikely ? 'i.private.likely' : 'i.private.unlikely')
          : t('na'),
        false,
        i.storage ? 'inf' : '',
      ],
      [t('i.webgpu'), esc(i.webgpu || t('unavailable'))],
      [
        t('i.perms'),
        i.perms?.api ? `${esc(i.perms.perm)} / ${esc(i.perms.api)}` : t('na'),
        s2.permissionsMismatch,
      ],
    ]),
  ];
  // Fiche : caractéristiques à gauche (système, GPU), empreintes à droite (empreintes, automatisation),
  // le reste en annexe ; une annexe qui porte une anomalie reste dépliée.
  // Sur la fiche, seulement les lignes qui portent la démonstration : une colonne courte garde le bas
  // de fiche (observations, échantillon, envoi) dans le premier écran.
  const [system, gpu, hw, fp, auto, ...rest] = tiles;
  const [sysCard, sysMore] = pick(system, [0, 1, 5, 3]); // OS, navigateur, écran, langues
  const [gpuCard, gpuMore] = pick(gpu, [0, 2]); // moteur de rendu, rendu logiciel
  const [autoCard, autoMore] = pick(auto, [0, 1, 4]); // webdriver, UA headless, incohérences
  $('#info').innerHTML = tileHtml(sysCard) + tileHtml(gpuCard);
  $('#prints').innerHTML = tileHtml({ ...fp, title: t('card.render') }) + tileHtml(autoCard);
  for (const id of ['#info', '#prints']) $(id).removeAttribute('aria-busy');
  const annex = [sysMore, gpuMore, hw, autoMore, ...rest].map((x) => ({
    html: tileHtml(x),
    shown: x.rows.some((r) => r[2]),
  }));
  const box = $('#annex');
  const wasOpen = box.querySelector('details.more')?.open;
  const shown = annex.filter((x) => x.shown),
    more = annex.filter((x) => !x.shown);
  box.innerHTML =
    (shown.length ? `<div class="tiles">${shown.map((x) => x.html).join('')}</div>` : '') +
    (more.length
      ? `<details class="more"${wasOpen ? ' open' : ''}><summary>${esc(t('info.more', { n: more.length }))}</summary><div class="tiles">${more.map((x) => x.html).join('')}</div></details>`
      : '');
}

/** Taille du texte du canvas, compensée quand le canvas est affiché plus petit que sa résolution (mobile). */
const typeSize = (cv) => Math.round(15 * Math.max(1, cv.width / (cv.clientWidth || cv.width)));

/** Plume : trait épais quand la main ralentit, fin quand elle file (vitesse en px/ms). */
const widthBySpeed = (v) => 3.2 - 2.4 * Math.min(1, v / 2.5);

/** Trace une ou plusieurs trajectoires (souris, ou un chemin par geste tactile) à la même échelle ; couleur = vitesse. */
function drawPaths(cv, paths, msg) {
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = css('--muted');
  ctx.font = `${typeSize(cv)}px ${css('--f-type')}`;
  ctx.textAlign = 'center';
  const all = paths.flat();
  if (all.length < 2) {
    const touchOnly = matchMedia('(pointer: coarse)').matches;
    ctx.fillText(
      msg || t(touchOnly ? 'mouse.empty.touch' : 'mouse.empty'),
      cv.width / 2,
      cv.height / 2,
    );
    return;
  }
  const xs = all.map((p) => p.x),
    ys = all.map((p) => p.y);
  const x0 = Math.min(...xs),
    y0 = Math.min(...ys);
  const w = Math.max(1, Math.max(...xs) - x0),
    h = Math.max(1, Math.max(...ys) - y0);
  const pad = 14,
    k = Math.min((cv.width - 2 * pad) / w, (cv.height - 2 * pad) / h);
  const px = (p) => [pad + (p.x - x0) * k, pad + (p.y - y0) * k];
  ctx.lineCap = 'round';
  ctx.strokeStyle = css(state.sim ? '--red' : '--blue');
  for (const samples of paths) {
    for (let i = 1; i < samples.length; i++) {
      const [ax, ay] = px(samples[i - 1]),
        [bx, by] = px(samples[i]);
      const sp =
        Math.hypot(samples[i].x - samples[i - 1].x, samples[i].y - samples[i - 1].y) /
        Math.max(1, samples[i].t - samples[i - 1].t);
      ctx.lineWidth = widthBySpeed(sp);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
  }
}

function drawHistogram(cv, dwells, flights) {
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = css('--muted');
  ctx.font = `${typeSize(cv)}px ${css('--f-type')}`;
  ctx.textAlign = 'center';
  if (dwells.length < 2) {
    ctx.fillText(t('keys.empty'), cv.width / 2, cv.height / 2);
    return;
  }
  const max = 400,
    bins = 20,
    bw = cv.width / bins,
    hist = (a) => {
      const h = new Array(bins).fill(0);
      a.forEach((v) => {
        if (v >= 0) h[Math.min(bins - 1, Math.floor((v / max) * bins))]++;
      });
      return h;
    };
  const hd = hist(dwells),
    hf = hist(flights),
    top = Math.max(1, ...hd, ...hf);
  [
    [hd, '--c-dwell'],
    [hf, '--c-flight'],
  ].forEach(([h, c], idx) => {
    ctx.fillStyle = css(c);
    ctx.globalAlpha = 0.85;
    h.forEach((n, i) => {
      const bh = (n / top) * (cv.height - 24);
      ctx.fillRect(i * bw + idx * (bw / 2), cv.height - 16 - bh, bw / 2 - 1, bh);
    });
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = css('--muted');
  ctx.textAlign = 'left';
  ctx.fillText('0 ms', 2, cv.height - 2);
  ctx.textAlign = 'right';
  ctx.fillText(`${max} ms`, cv.width - 2, cv.height - 2);
}

function renderBehavior(b) {
  // Sans mouvement de souris (mobile), on trace les glissements tactiles.
  const swipes = b.gestures.map((g) => g.pts).filter((p) => p.length >= 2);
  // Les navigateurs mobiles émettent quelques mouvements de souris après chaque tape : trop peu pour être une trajectoire.
  const mousePath = b.samples.length >= 8 ? [b.samples] : [];
  drawPaths(
    $('#mouseCv'),
    mousePath.length || swipes.length ? [...mousePath, ...swipes] : [b.samples],
  );
  drawHistogram($('#keyCv'), b.keys.dwells, b.keys.flights);
  const m = b.mouse,
    k = b.keys;
  const tc = b.touch;
  $('#mouseStats').textContent = [
    m.n > 1 && (m.n >= 8 || tc.strokes + tc.taps === 0)
      ? t('mouse.stats', {
          n: m.n,
          lin: fmt(m.linearity, 3),
          jit: fmt(m.jitter, 2),
          cv: fmt(m.speedCV, 2),
        })
      : '',
    tc.strokes + tc.taps > 0 ? t('touch.stats', { s: tc.strokes, t: tc.taps }) : '',
  ]
    .filter(Boolean)
    .join(' · ');
  $('#keyStats').textContent =
    k.count > 1
      ? t('keys.stats', {
          n: k.count,
          dw: Math.round(k.dwellMean),
          dcv: fmt(k.dwellCV, 2),
          fl: Math.round(k.flightMean),
          fcv: fmt(k.flightCV, 2),
        })
      : '';
}

/** N° de fiche : les 4 premiers octets du nonce (base64url), toujours 8 chiffres hexadécimaux. */
function cardNumber(nonce) {
  try {
    const bin = atob(String(nonce).replace(/-/g, '+').replace(/_/g, '/'));
    return [...bin.slice(0, 4)]
      .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  } catch {
    return '––––––––';
  }
}

function renderToken(score, signals, raw) {
  if (!state.challenge) return;
  const { payload, token } = buildToken(state.challenge, state.pow, score, signals, raw);
  state.payload = payload;
  state.token = token;
  $('#cf_token').value = token;
  $('#cardNo').textContent = cardNumber(state.challenge.nonce);
  // Les données brutes occupent l'essentiel du jeton : résumées à l'affichage.
  const rawView = payload.raw
    ? { mouse: `[${payload.raw.m.length} points]`, keys: `[${payload.raw.k.length} events]` }
    : null;
  $('#tokenJson').textContent = JSON.stringify(
    {
      ...payload,
      raw: rawView,
      signals: { ...signals, ua: String(signals.ua).slice(0, 48) + '…' },
    },
    null,
    2,
  );
  $('#tokenSizeLine').textContent = t('token.size', { n: token.length });
  $('#powStatus').textContent = state.pow
    ? t('pow.done', { n: state.pow.attempts, ms: state.powMs })
    : t('pow.running', { n: state.powAttempts });
}

function render() {
  if (!state.fp) return;
  // Fiche figée : on garde l'instantané pris au gel. L'affichage ne bouge plus et l'envoi porte cet
  // état figé (seuls le défi et la preuve de travail sont renouvelés).
  const snap = state.frozen && state.snap;
  const b = snap ? snap.b : currentBehavior();
  const signals = snap ? snap.signals : buildSignals(b);
  const res = snap ? snap.res : evaluate(signals, state.weights);
  state.lastEval = res;
  if (!snap) {
    renderGauge(res);
    renderRules(res);
    renderInfo(b);
    renderBehavior(b);
  }
  updateLabCosts(res);
  renderToken(res.score, signals, b.raw);
  renderSimNote(currentBehavior());
}

function renderSimNote(b) {
  const active = [state.simKind, Object.keys(state.overrides).length && 'headless'].filter(Boolean);
  // Une nouvelle trajectoire a été enregistrée : la note sur la trajectoire consommée n'a plus lieu d'être.
  if (state.consumed && (b.mouse.n >= 8 || b.keys.count >= 2 || b.touch.strokes > 0))
    state.consumed = false;
  $('#simNote').textContent = [
    active.length
      ? t('sim.note', { list: active.map((k) => t('sim.' + k)).join(', ') })
      : state.consumed
        ? t('consumed.note')
        : '',
    state.frozen ? t('freeze.note') : '',
  ]
    .filter(Boolean)
    .join(' ');
  const fiche = $('#fiche');
  fiche.classList.toggle('simulating', active.length > 0);
  fiche.classList.toggle('frozen', !!state.frozen);
  fiche.dataset.sim = t('stamp.sim');
  fiche.dataset.frozen = t('stamp.frozen');
  for (const [id, on] of [
    ['#btnBot', state.simKind === 'bot'],
    ['#btnAgent', state.simKind === 'agent'],
    ['#btnHeadless', active.includes('headless')],
  ]) {
    $(id).setAttribute('aria-pressed', on);
  }
  $('#btnFreeze').setAttribute('aria-pressed', !!state.frozen);
  $('#btnFreeze').textContent = t(state.frozen ? 'freeze.btn.on' : 'freeze.btn');
  $('#btnReset').disabled = !active.length;
  // Fiche figée : les simulations et l'effacement sont verrouillés (sinon l'écran mentirait).
  for (const id of ['#btnBot', '#btnAgent', '#btnHeadless', '#btnReset', '#btnClear'])
    $(id).setAttribute('aria-disabled', !!state.frozen);
}

// ── Vérification / formulaire ──────────────────────────────────────────────
async function verify(form) {
  if (mode === 'server') {
    let r;
    try {
      r = await fetch('api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    } catch {
      return { ok: false, error: 'net', steps: [] };
    }
    if (r.status === 429)
      return { ok: false, steps: [{ id: 'rate', ok: false, d: 'limit', p: {} }] };
    try {
      return await r.json();
    } catch {
      return { ok: false, error: 'http', status: r.status, steps: [] };
    }
  }
  demo.minScore = state.threshold;
  demo.weights = state.weights;
  return verifyToken(form, demo);
}

const timeFmt = (d) => new Intl.DateTimeFormat(getLang(), { timeStyle: 'medium' }).format(d);

/** Conseil après un refus au seuil : construit à partir des règles qui ont réellement coûté des points. */
function thresholdHint(ev) {
  if (ev?.simulated) return t('hint.threshold.sim');
  const hits = (ev?.items || []).filter((i) => i.hit);
  const cost = (groups) =>
    hits.filter((i) => groups.includes(i.group)).reduce((n, i) => n + i.malus, 0);
  const machineGroups = ['automation', 'hardware', 'coherence'];
  const machine = cost(machineGroups);
  const behavior = cost(['behavior', 'agent']);
  if (machine > behavior) {
    const list = hits
      .filter((i) => machineGroups.includes(i.group))
      .sort((x, y) => y.malus - x.malus)
      .slice(0, 3)
      .map((i) => t('rl.' + i.id))
      .join(', ');
    return t('hint.threshold.machine', { list });
  }
  return behavior > 0 ? t('hint.threshold.behavior') : t('hint.threshold');
}

function showResult(res) {
  state.lastResult = res;
  const status$ = $('#resultStatus');
  if (!res) {
    status$.classList.remove('stale');
    $('#result').innerHTML = status$.innerHTML = '';
    $('#barDecision').hidden = true;
    return;
  }
  const ok = !!res.ok && !res.error;
  const meta = res.meta || {};
  const stamp = (finalText) =>
    `<div class="dstamp ${ok ? 'ok' : 'ko'}"><span class="dstamp-k">${esc(t('card.decision'))}</span>` +
    `<strong class="dstamp-v" aria-hidden="true">${esc(t(ok ? 'decision.ok' : 'decision.ko'))}</strong>` +
    `<p class="final ${ok ? 'ok' : 'ko'}">${esc(finalText)}</p>` +
    `<span class="dstamp-meta">${esc(t('decision.meta', { no: meta.no || '', t: meta.at ? timeFmt(meta.at) : '' }))}</span></div>`;
  const tail =
    `<p class="stale-note">${esc(t('decision.stale'))}</p>` +
    `<button type="button" class="link small" data-act="clear-decision">${esc(t('decision.clear'))}</button>`;
  const fpNote = !ok && !meta.simulated ? `<p class="fp-note">${t('fp.note')}</p>` : '';
  $('#barDecision').hidden = false;
  $('#barDecision').innerHTML =
    `${esc(t('bar.decision'))} <strong class="${ok ? 'ok' : 'ko'}">${esc(t(ok ? 'bar.decision.ok' : 'bar.decision.ko'))}</strong>`;
  if (res.error) {
    // Pas de trace : le serveur n'a pas pu répondre.
    status$.innerHTML =
      stamp(t('res.ko')) +
      `<p class="hint">${esc(res.error === 'net' ? t('res.neterr') : t('res.httperr', { status: res.status }))}</p>` +
      tail;
    $('#result').innerHTML = '';
    return;
  }
  const codeText = (c) => {
    const [k, a, b] = c.split('|');
    return t('hd.' + k, { a, b });
  };
  const detail = (s) =>
    s.d === 'skipped'
      ? t('sd.skipped')
      : t(
          `sd.${s.id}.${s.d}`,
          s.p.codes ? { ...s.p, list: s.p.codes.map(codeText).join(' ; ') } : s.p,
        );
  // Un contrôle « non applicable » (mode démo : en-têtes, UA, réputation) n'a rien vérifié : ni réussi ni échoué.
  const status = (s) =>
    s.ok === true && s.d === 'na' ? 'skip' : s.ok === true ? 'ok' : s.ok === false ? 'ko' : 'na';
  const label = { ok: 'st.ok', ko: 'st.ko', na: 'st.na', skip: 'st.notApplicable' };
  const line = (s) => {
    const st = status(s);
    return `<li class="${st}"><span class="st">${esc(t(label[st]))}</span><span><strong>${esc(t('step.' + s.id, s.p))}</strong> : ${esc(detail(s))}</span></li>`;
  };
  const failed = res.steps.find((s) => s.ok === false);
  const done = res.steps.filter((s) => s.ok !== null && s.ok !== undefined);
  const skipped = res.steps.filter((s) => s.ok === null || s.ok === undefined);
  const hint = failed
    ? failed.id === 'threshold'
      ? thresholdHint(meta.eval)
      : t('hint.' + failed.id)
    : '';
  // Verdict d'abord (seule partie annoncée par les lecteurs d'écran), puis la trace repliée.
  status$.innerHTML =
    stamp(
      res.ok
        ? t('res.ok', { s: res.score })
        : failed
          ? t('res.koAt', { reason: t('fail.' + failed.id, failed.p) })
          : t('res.ko'),
    ) +
    (hint ? `<p class="hint">${esc(hint)}</p>` : '') +
    fpNote +
    tail;
  const wasOpen = $('#result details.trace')?.open;
  $('#result').innerHTML =
    `<details class="trace"${wasOpen || !res.ok ? ' open' : ''}><summary>${esc(t('decision.trace', { n: res.steps.length }))}</summary>` +
    `<ul class="steps">${done.map(line).join('')}</ul>` +
    (skipped.length
      ? `<details class="skipped"><summary>${esc(t('res.skipped', { n: skipped.length }))}</summary><ul class="steps">${skipped.map(line).join('')}</ul></details>`
      : '') +
    `</details>`;
}

/** Après un envoi : amener la décision dans la vue (sans animation si le visiteur l'a demandé). */
function revealResult() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('#resultStatus').scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
}

/** La fiche a changé depuis la dernière décision : la marquer périmée plutôt que la laisser mentir. */
function markStale() {
  if (state.lastResult) $('#resultStatus').classList.add('stale');
}

async function submitForm(form, { renew = true } = {}) {
  state.lastForm = form;
  const meta = {
    no: $('#cardNo').textContent,
    at: new Date(),
    eval: state.lastEval,
    simulated: simActive(),
  };
  let res = await verify(form);
  if (!res.ok && res.stepUp) {
    // Score limite : vérification supplémentaire (preuve de travail plus lourde) plutôt qu'un refus.
    $('#resultStatus').innerHTML = `<p aria-busy="true">${esc(t('res.stepup'))}</p>`;
    $('#result').innerHTML = '';
    const challenge =
      res.stepUp === true
        ? { ...(await getChallenge('demo', LIMITS.powBits + LIMITS.stepUpBits)), up: 1 }
        : res.stepUp;
    res = await verify(await resolveStepUp(form, challenge));
  }
  $('#resultStatus').classList.remove('stale');
  showResult({ ...res, meta });
  revealResult();
  // Serveur réel : une trajectoire acceptée est mémorisée ; le jeton suivant doit en enregistrer une nouvelle.
  if (res.ok && mode === 'server' && !state.sim) {
    rec.clearBehavior();
    state.consumed = true;
    dirty = true;
  }
  if (renew) await newChallenge();
}

/** Un seul envoi à la fois : les boutons du formulaire sont désactivés, celui qui a été cliqué est marqué occupé. */
const formButtons = ['#btnSubmit', '#btnReplay', '#btnForge', '#btnHoney'];
// aria-disabled plutôt que disabled : le bouton cliqué garde le focus clavier pendant l'envoi.
async function busy(btn, task) {
  if (state.sending) return;
  state.sending = true;
  formButtons.forEach((id) => $(id).setAttribute('aria-disabled', 'true'));
  $(btn).setAttribute('aria-busy', 'true');
  try {
    await task();
  } finally {
    $(btn).removeAttribute('aria-busy');
    formButtons.forEach((id) => $(id).removeAttribute('aria-disabled'));
    $('#btnReplay').disabled = !state.lastForm;
    renderReplayNote();
    state.sending = false;
  }
}
const renderReplayNote = () =>
  ($('#atkReplay').textContent = t(state.lastForm ? 'atk.replay' : 'atk.replay.off'));

async function currentForm(extra = {}) {
  await state.powPromise;
  // Un jeton de moins de 2 s est refusé (« trop rapide ») : attendre plutôt que punir un visiteur pressé.
  const wait = state.challenge ? state.challenge.ts + LIMITS.minAgeMs + 150 - Date.now() : 0;
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  render();
  return {
    name: $('#name').value,
    message: $('#typing').value,
    website: $('#website').value,
    cf_token: state.token,
    ...extra,
  };
}

$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  busy('#btnSubmit', async () => submitForm(await currentForm()));
});
$('#btnReplay').addEventListener('click', () =>
  busy('#btnReplay', async () => state.lastForm && submitForm(state.lastForm, { renew: false })),
);
$('#btnForge').addEventListener('click', () =>
  busy('#btnForge', async () => {
    const form = await currentForm();
    const p = decodeToken(form.cf_token);
    p.score = 100;
    await submitForm({ ...form, cf_token: encodeToken(p) });
  }),
);
$('#btnHoney').addEventListener('click', () =>
  busy('#btnHoney', async () => {
    $('#website').value = 'http://spam.example';
    try {
      await submitForm(await currentForm());
    } finally {
      $('#website').value = '';
    }
  }),
);

// ── Simulations ────────────────────────────────────────────────────────────
// Bot et agent remplacent tous deux le comportement : l'un exclut l'autre. Headless se cumule avec eux.
function toggleBehaviorSim(kind, make) {
  if (state.frozen) return;
  markStale();
  const on = state.simKind !== kind;
  state.simKind = on ? kind : null;
  state.sim = on ? make() : null;
  dirty = true;
}
$('#btnBot').addEventListener('click', () =>
  toggleBehaviorSim('bot', () => ({
    mouse: simulateBotMouse(),
    keys: simulateBotKeys(),
    gestures: simulateBotTouch(),
  })),
);
$('#btnAgent').addEventListener('click', () => toggleBehaviorSim('agent', simulateAgent));
$('#btnHeadless').addEventListener('click', () => {
  if (state.frozen) return;
  markStale();
  state.overrides = Object.keys(state.overrides).length
    ? {}
    : {
        webdriver: true,
        headlessUA: true,
        softwareGpu: true,
        gpuRenderer: 'Google SwiftShader',
        cores: 1,
      };
  dirty = true;
});
// Arrêter les simulations ne touche pas à ce que le visiteur a tapé ni à sa trajectoire réelle.
$('#btnReset').addEventListener('click', () => {
  if (state.frozen) return;
  markStale();
  state.sim = null;
  state.simKind = null;
  state.overrides = {};
  dirty = true;
});
$('#btnFreeze').addEventListener('click', () => {
  state.frozen = !state.frozen;
  state.frozenAt = state.frozen ? new Date() : null;
  // Instantané pris au gel : c'est lui qui s'affiche et qui part à l'envoi.
  if (state.frozen) {
    const b = currentBehavior();
    const signals = buildSignals(b);
    state.snap = { b, signals, res: evaluate(signals, state.weights) };
  } else state.snap = null;
  markStale();
  renderFrozenAt();
  lastRulesKey = lastInfoKey = ''; // à la reprise, tout se redessine
  dirty = true;
});
// Repartir d'un échantillon propre : trajectoire et frappes effacées, le texte tapé reste.
$('#btnClear').addEventListener('click', () => {
  if (state.frozen) return;
  rec.clearBehavior();
  state.consumed = false;
  markStale();
  dirty = true;
});
$('#resultStatus').addEventListener('click', (e) => {
  if (e.target.closest('[data-act="clear-decision"]')) {
    showResult(null);
    $('#btnSubmit').focus();
  }
});
$('#btnIp').addEventListener('click', async () => {
  $('#ipOut').textContent = t('ip.loading');
  state.ipStatus = 'ip.loading';
  try {
    state.ip = await fetchPublicIP();
    state.ipStatus = 'ip.ok';
  } catch {
    state.ipStatus = 'ip.fail';
  }
  $('#ipOut').textContent = t(state.ipStatus);
  dirty = true;
});

function renderFrozenAt() {
  const at = state.frozenAt && timeFmt(state.frozenAt);
  $('#cardAt').textContent = at ? t('freeze.at', { t: at }) : '';
  $('#stampFrozen').hidden = !at;
  $('#stampFrozen').textContent = at ? t('stamp.frozenAt', { t: at }) : '';
}

// ── Labo (panneau latéral rétractable) ─────────────────────────────────────
// Règles déclenchées en tête (avec leur coût actuel), puis les autres par famille, comme dans Observations.
// Reconstruit à l'ouverture et au changement de langue seulement : jamais pendant qu'on fait glisser un curseur.
function renderLab() {
  const hitIds = new Set((state.lastEval?.items || []).filter((i) => i.hit).map((i) => i.id));
  const row = (r) => {
    const w = state.weights[r.id] ?? r.weight;
    return `<div class="lab-row${hitIds.has(r.id) ? ' hit' : ''}" data-rule="${r.id}"><label for="w-${r.id}"><span>${esc(t('rl.' + r.id))} <small class="lab-cost" id="wc-${r.id}"></small></span><strong id="wv-${r.id}">${w}</strong></label>
      <input type="range" id="w-${r.id}" data-id="${r.id}" min="0" max="100" value="${w}"></div>`;
  };
  const hits = RULES.filter((r) => hitIds.has(r.id));
  let html = hits.length
    ? `<p class="lab-grp">${esc(t('lab.hits'))}</p>${hits.map(row).join('')}`
    : '';
  let group = '';
  for (const r of RULES.filter((x) => !hitIds.has(x.id))) {
    if (r.group !== group) {
      group = r.group;
      html += `<p class="lab-grp">${esc(t('g.' + group))}</p>`;
    }
    html += row(r);
  }
  $('#lab').innerHTML = html;
  if (state.lastEval) updateLabCosts(state.lastEval);
}

function updateLabCosts(res) {
  for (const it of res.items) {
    const el = document.getElementById('wc-' + it.id);
    if (el) el.textContent = it.hit ? t('lab.now', { n: it.malus }) : '';
  }
}

function setupLab() {
  renderLab();
  $('#lab').addEventListener('input', (e) => {
    const id = e.target.dataset.id;
    if (!id) return;
    state.weights[id] = Number(e.target.value);
    $(`#wv-${id}`).textContent = e.target.value;
    markStale();
    dirty = true;
  });
  $('#thr').addEventListener('input', (e) => {
    state.threshold = Number(e.target.value);
    $('#thrLabel').textContent = state.threshold;
    markStale();
    dirty = true;
  });
  $('#btnLabReset').addEventListener('click', () => {
    for (const k of Object.keys(state.weights)) delete state.weights[k];
    renderLab();
    state.threshold = DEFAULT_THRESHOLD;
    $('#thr').value = DEFAULT_THRESHOLD;
    $('#thrLabel').textContent = DEFAULT_THRESHOLD;
    dirty = true;
  });

  const panel = $('#labPanel'),
    tab = $('#labToggle');
  const set = (open) => {
    if (open) renderLab();
    panel.classList.toggle('open', open);
    tab.setAttribute('aria-expanded', open);
    if (open) $('#labClose').focus();
    else tab.focus();
    try {
      localStorage.setItem('labOpen', open ? '1' : '0');
    } catch {
      /* ignoré */
    }
  };
  tab.addEventListener('click', () => set(!panel.classList.contains('open')));
  $('#labClose').addEventListener('click', () => set(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('open')) set(false);
  });
  let saved = null;
  try {
    saved = localStorage.getItem('labOpen');
  } catch {
    /* ignoré */
  }
  panel.hidden = false;
  // Sur petit écran, le labo couvrirait toute la fiche : ne jamais le rouvrir d'office.
  if (saved === '1' && matchMedia('(min-width: 761px)').matches) {
    panel.classList.add('open');
    tab.setAttribute('aria-expanded', 'true');
  }
}

// Hauteur du bandeau fixe : le panneau labo se place juste dessous.
function trackBarHeight() {
  const bar = $('#bar');
  const apply = () =>
    document.documentElement.style.setProperty('--bar-h', bar.offsetHeight + 'px');
  apply();
  if ('ResizeObserver' in window) new ResizeObserver(apply).observe(bar);
  else window.addEventListener('resize', apply);
}

// ── Démarrage ──────────────────────────────────────────────────────────────
async function init() {
  applyI18n();
  renderMode();
  setupLab();
  trackBarHeight();
  if (!window.crypto?.subtle) {
    $('#modeNote').textContent = t('note.insecure');
    return;
  }
  renderReplayNote();
  ({ signals: state.fp, info: state.info } = await collectFingerprint());
  await newChallenge();
  // Premier remplissage : les lignes de la fiche s'inscrivent l'une après l'autre (CSS), une seule fois.
  $('#fiche').classList.add('first-fill');
  render();
  setTimeout(() => $('#fiche').classList.remove('first-fill'), 1800);
  setInterval(() => {
    if (state.challenge && Date.now() - state.challenge.ts > 100_000) newChallenge(); // le jeton expire à 120 s
    if (dirty || rec.version !== lastVersion) {
      dirty = false;
      lastVersion = rec.version;
      render();
    }
  }, 400);
}
init();
