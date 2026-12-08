// Page d'administration : statistiques agrégées du serveur (GET /api/stats, jeton Bearer).
import { t, fmt, getLang, applyI18n } from './i18n.js';

const $ = (s) => document.querySelector(s);
const STORE_KEY = 'tt-admin-token'; // sessionStorage : oublié à la fermeture de l'onglet
let last = null; // dernières statistiques reçues, pour réafficher dans l'autre langue
let loadedAt = null; // heure de ces statistiques
let staleSince = false; // la dernière actualisation a échoué : les chiffres affichés sont anciens
let sending = false;

const pct = (x) =>
  new Intl.NumberFormat(getLang(), { style: 'percent', maximumFractionDigits: 0 }).format(x);
const time = (d) => new Intl.DateTimeFormat(getLang(), { timeStyle: 'medium' }).format(d);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
/** Traduction, ou identifiant lisible si le serveur connaît une règle ou une étape que cette page ne connaît pas. */
const label = (key, id, p) => {
  const s = t(key, p);
  return s === key ? id.replace(/[_-]+/g, ' ') : s;
};

const storage = {
  get: () => {
    try {
      return sessionStorage.getItem(STORE_KEY);
    } catch {
      return null;
    }
  },
  set: (v) => {
    try {
      if (v) sessionStorage.setItem(STORE_KEY, v);
      else sessionStorage.removeItem(STORE_KEY);
    } catch {
      /* stockage indisponible : il faudra ressaisir le jeton */
    }
  },
};

/**
 * Barres horizontales dans un tableau (libellé, barre, nombre et part) : les lecteurs d'écran lisent les lignes.
 * rows : { label, count, share, cls, rowCls, explain }.
 */
function table(box, rows, labelledby) {
  box.replaceChildren();
  if (!rows.length) {
    box.append(el('p', 'admin-desc', t('adm.none')));
    return;
  }
  const max = Math.max(1, ...rows.map((r) => r.count));
  const tbl = el('table', 'admin-bars');
  tbl.setAttribute('aria-labelledby', labelledby);
  const head = el('thead');
  const hr = el('tr');
  for (const k of ['adm.col.label', 'adm.col.chart', 'adm.col.count']) {
    const th = el('th', null, t(k));
    th.scope = 'col';
    hr.append(th);
  }
  head.append(hr);
  const body = el('tbody');
  for (const r of rows) {
    const tr = el('tr', r.rowCls || null);
    const th = el('th');
    th.scope = 'row';
    if (r.explain) {
      // Règle dépliable : ce qu'elle détecte, avec le texte déjà affiché sur la démo.
      const d = el('details');
      d.append(el('summary', null, r.label), el('p', null, r.explain));
      th.append(d);
    } else th.textContent = r.label;
    const chart = el('td');
    const track = el('span', 'admin-track');
    const fill = el('span', 'admin-fill' + (r.cls ? ' ' + r.cls : ''));
    fill.style.width = `${(r.count / max) * 100}%`; // CSSOM : autorisé par la CSP (pas de style en ligne)
    track.append(fill);
    chart.append(track);
    const value = el('td', 'admin-value', fmt(r.count));
    if (r.share != null) value.append(el('small', null, pct(r.share)));
    tr.append(th, chart, value);
    body.append(tr);
  }
  tbl.append(head, body);
  box.append(tbl);
}

function render() {
  if (!last) return;
  const s = last;
  $('#results').hidden = false;
  $('#results').classList.toggle('stale', !!staleSince);
  $('#observeNote').hidden = !s.observe;
  $('#meta').textContent = t('adm.updated', { h: s.windowHours, time: time(loadedAt) });
  $('#stale').hidden = !staleSince;
  $('#stale').textContent = staleSince ? t('adm.stale', { time: time(loadedAt) }) : '';

  const empty = s.total === 0;
  $('#empty').hidden = !empty;
  $('#charts').hidden = empty;
  if (empty) {
    $('#empty').innerHTML = t('adm.empty', { h: s.windowHours });
    return;
  }

  // Chiffres clés : les refus d'abord, c'est sur eux qu'on règle le seuil.
  const refused = s.total - s.accepted;
  $('#refusedLabel').textContent = t(s.observe ? 'adm.refusedObs' : 'adm.refused');
  $('#acceptedLabel').textContent = t(s.observe ? 'adm.acceptedObs' : 'adm.accepted');
  $('#refused').textContent = fmt(refused);
  $('#accepted').textContent = fmt(s.accepted);
  $('#total').textContent = fmt(s.total);
  $('#refusedShare').textContent = t('adm.share', { p: pct(refused / s.total) });
  $('#acceptedShare').textContent = t('adm.share', { p: pct(s.accepted / s.total) });

  // Histogramme coloré par issue : refusée, vérification supplémentaire (palier), acceptée.
  const min = s.minScore;
  const relax = s.observe ? 0 : (s.stepUpRelax ?? 0);
  const low = min - relax;
  const band = (b) =>
    min == null ? null : b.from >= min ? 'ok' : b.to < low ? 'bad' : relax ? 'warn' : 'bad';
  $('#histDesc').hidden = min == null;
  $('#histDesc').textContent =
    min == null
      ? ''
      : relax
        ? t('adm.hist.desc', { min, low, max: min - 1 })
        : t('adm.hist.descObs', { min });
  const legend = $('#legend');
  legend.replaceChildren();
  if (min != null) {
    const items = [['bad', t('adm.band.bad', { low })]];
    if (relax) items.push(['warn', t('adm.band.warn', { low, max: min - 1 })]);
    items.push(['ok', t('adm.band.ok', { min })]);
    for (const [cls, text] of items) {
      const li = el('li');
      li.append(el('i', cls), document.createTextNode(text));
      legend.append(li);
    }
  }
  // Les refus survenus avant le calcul du score (piège, signature, rejeu…) n'ont pas de score : ligne à part.
  const scored = s.histogram.reduce((n, b) => n + b.count, 0);
  const unscored = s.total - scored;
  const hist = s.histogram.map((b) => ({
    label: `${b.from}–${b.to}`,
    count: b.count,
    share: b.count / s.total,
    cls: band(b),
  }));
  if (unscored > 0)
    hist.unshift({
      label: t('adm.unscored'),
      count: unscored,
      share: unscored / s.total,
      cls: 'bad',
      rowCls: 'unscored',
    });
  $('#unscoredNote').hidden = unscored <= 0;
  table($('#histogram'), hist, 'h-hist');

  table(
    $('#rules'),
    s.topRules.map((r) => ({
      label: label('rl.' + r.id, r.id),
      explain: t('re.' + r.id) === 're.' + r.id ? null : t('re.' + r.id),
      count: r.count,
      share: r.count / s.total,
      cls: 'bad',
    })),
    'h-rules',
  );
  table(
    $('#steps'),
    s.topSteps.map((r) => ({
      label: label('fail.' + r.id, r.id, { min: min ?? '?' }),
      count: r.count,
      share: refused ? r.count / refused : null,
      cls: 'bad',
    })),
    'h-steps',
  );
}

function showError(msg) {
  $('#error').textContent = msg;
  $('#token').setAttribute('aria-invalid', 'true');
}
function clearError() {
  $('#error').textContent = '';
  $('#token').removeAttribute('aria-invalid');
}

/** Connecté : le formulaire de jeton se replie en une barre « Actualiser · Oublier le jeton ». */
function showSession(on) {
  $('#loginForm').hidden = on;
  $('#session').hidden = !on;
}

async function load(token, btn) {
  if (sending) return;
  sending = true;
  clearError();
  btn.disabled = true;
  btn.setAttribute('aria-busy', 'true');
  try {
    let r;
    try {
      r = await fetch('api/stats', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
    } catch {
      return fail(t('adm.eNet'));
    }
    if (r.status === 401) {
      // Jeton refusé (ou changé côté serveur) : retour au formulaire.
      storage.set(null);
      showSession(false);
      return fail(t('adm.e401'), true);
    }
    if (r.status === 404) return fail(t('adm.e404'));
    if (r.status === 429) return fail(t('adm.e429'));
    if (r.status >= 500) return fail(t('adm.e5xx', { status: r.status }));
    if (!r.ok) return fail(t('adm.eHttp', { status: r.status }));
    last = await r.json();
    loadedAt = new Date();
    staleSince = false;
    storage.set(token);
    showSession(true);
    render();
    $('#status').textContent = t('adm.loaded', { n: last.total });
  } finally {
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
    sending = false;
  }
}

/** Échec : message, et les anciens chiffres restent visibles mais grisés et datés. */
function fail(msg, focusToken = false) {
  showError(msg);
  if (last) {
    staleSince = true;
    render();
  }
  if (focusToken) $('#token').focus();
}

$('#loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const token = $('#token').value.trim();
  if (!token) {
    showError(t('adm.required'));
    $('#token').focus();
    return;
  }
  load(token, $('#btnLoad'));
});
$('#token').addEventListener('input', clearError);
$('#btnRefresh').addEventListener('click', () => load(storage.get() || '', $('#btnRefresh')));
$('#btnForget').addEventListener('click', () => {
  storage.set(null);
  last = null;
  staleSince = false;
  $('#results').hidden = true;
  $('#token').value = '';
  clearError();
  showSession(false);
  $('#token').focus();
});

applyI18n();
// Jeton déjà saisi dans cet onglet : chargement direct.
const saved = storage.get();
if (saved) {
  $('#token').value = saved;
  load(saved, $('#btnLoad'));
}
