/* Luzern Gastro-Finder – Vanilla JS, kein Backend. */
'use strict';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

let DATA = [];
let META = {};

/* ---------- Tag-Labels (für Begründungen & Filter) ---------- */
const TAG_TEXT = {
  gruppe: 'gruppentauglich', kollegen: 'gut für Teamrunden', afterwork: 'ideal zum Feierabend', eltern: 'angenehm mit Eltern',
  familie: 'familienfreundlich', kinder: 'mit Kinderbereich', date: 'stimmig für ein Date', ruhig: 'ruhig genug für Gespräche',
  gemuetlich: 'gemütlich', kaffee: 'guter Kaffee', essen: 'gutes Essen', bier: 'starke Bierauswahl', wein: 'tolle Weinauswahl',
  cocktails: 'feine Cocktails', tanzen: 'zum Tanzen', party: 'Partystimmung', live_musik: 'Live-Musik', spaet: 'lange offen',
  terrasse: 'mit Terrasse', aussicht: 'mit Aussicht', seesicht: 'Blick aufs Wasser', schick: 'stilvoll', apero: 'perfekt für Apéro',
  guenstig: 'günstig', sport_tv: 'Sport live', spiele: 'Spiele vor Ort', laptop: 'Laptop-tauglich', brunch: 'Brunch',
  tagsueber: 'tagsüber offen', traditionell: 'traditionelle Beiz', alternativ: 'alternativer Vibe', kultig: 'Kultlokal',
  vegan: 'vegane Optionen', quiz: 'Quiz-Abende', karaoke: 'Karaoke', latin: 'Latin-Sound', techno: 'Elektro/Techno', rock: 'Rock',
  lebendig: 'lebendige Stimmung', gehoben: 'gehobenes Niveau', kultur: 'Kulturprogramm', raucher: 'Raucherlokal', dj: 'DJs',
};

/* ---------- Intents für die Szenario-Suche ---------- */
const INTENTS = [
  { id: 'kollegen', label: 'Kollegen/Team', kw: ['kolleg', 'team', 'arbeit', 'buro', 'gschaft', 'geschaft', 'firma', 'afterwork', 'feierabend', 'apero mit'],
    w: { kollegen: 3, gruppe: 2, afterwork: 2, essen: 0.5 } },
  { id: 'freunde', label: 'Freunde', kw: ['freunde', 'kumpel', 'jungs', 'madels', 'frauen', 'gspane', 'kollegen'], w: { freunde: 2, gruppe: 1 } },
  { id: 'eltern', label: 'Eltern/Familie (ruhig)', kw: ['eltern', 'mutter', 'vater', 'mami', 'papi', 'mama', 'papa', 'grossel', 'oma', 'opa', 'schwieger', 'tante', 'onkel'],
    w: { eltern: 4, ruhig: 3, gemuetlich: 2, kaffee: 0.5 }, neg: { laut: 4, party: 3, raucher: 4, tanzen: 3, techno: 3, sport_tv: 2 }, calm: true },
  { id: 'kinder', label: 'Mit Kindern', kw: ['kind', 'kinder', 'baby', 'kids', 'familie', 'tochter', 'sohn'],
    w: { kinder: 5, familie: 4, tagsueber: 1 }, neg: { raucher: 6, party: 4, laut: 3, spaet: 1 }, calm: true, day: true },
  { id: 'date', label: 'Date', kw: ['date', 'romant', 'zu zweit', 'freundin', 'partnerin', 'partner', 'verabred', 'kennenlernen', 'tinder', 'jahrestag', 'liebe'],
    w: { date: 4, cocktails: 1, wein: 1, gemuetlich: 1.5, ruhig: 1, schick: 1 }, neg: { sport_tv: 3, laut: 2, raucher: 1.5, stammtisch: 2 } },
  { id: 'kaffee', label: 'Kaffee', kw: ['kaffee', 'kafi', 'cafe', 'espresso', 'cappuccino', 'latte', 'kuchen', 'zmorge', 'fruhstuck', 'brunch', 'tee'],
    w: { kaffee: 5, tagsueber: 2, brunch: 1 }, neg: { party: 3 }, day: true },
  { id: 'essen', label: 'Essen', kw: ['essen', 'hunger', 'znacht', 'zmittag', 'abendessen', 'mittagessen', 'dinner', 'lunch', 'pizza', 'fondue', 'burger', 'tapas', 'futtern'],
    w: { essen: 5 } },
  { id: 'trinken', label: 'Drinks', kw: ['trinken', 'drink', 'drinks', 'anstossen', 'apero', 'feiern'], w: { bier: 1, cocktails: 1, wein: 1, apero: 1 } },
  { id: 'bier', label: 'Bier', kw: ['bier', 'pint', 'stange', 'craft'], w: { bier: 4 } },
  { id: 'wein', label: 'Wein', kw: ['wein', 'vino', 'weinbar', 'glas rot', 'glas weiss'], w: { wein: 5 } },
  { id: 'cocktails', label: 'Cocktails', kw: ['cocktail', 'gin', 'negroni', 'spritz', 'champagner', 'drinks'], w: { cocktails: 4, schick: 1 } },
  { id: 'gemuetlich', label: 'gemütlich', kw: ['gemutlich', 'gmuetlich', 'gmutlich', 'entspannt', 'chillig', 'gemuetlich', 'locker', 'kuschelig'], w: { gemuetlich: 3, ruhig: 1 }, neg: { party: 1.5 } },
  { id: 'ruhig', label: 'ruhig', kw: ['ruhig', 'leise', 'reden', 'gesprach', 'unterhalten', 'quatschen'], w: { ruhig: 4 }, neg: { laut: 4, party: 3, tanzen: 2 }, calm: true },
  { id: 'party', label: 'Party/Tanzen', kw: ['party', 'tanzen', 'feiern', 'club', 'disco', 'abgehen', 'eskal', 'ausgang', 'techno', 'house'],
    w: { tanzen: 4, party: 3, spaet: 1, dj: 1 }, neg: { ruhig: 1 } },
  { id: 'live', label: 'Live-Musik', kw: ['live', 'konzert', 'band', 'jazz', 'musik'], w: { live_musik: 5 } },
  { id: 'sport', label: 'Sport schauen', kw: ['match', 'fussball', 'spiel schauen', 'sport', 'fcl', 'hockey', 'champions league'], w: { sport_tv: 5, bier: 1 } },
  { id: 'spaet', label: 'spät', kw: ['spat', 'lange', 'nach mitternacht', 'afterhour', 'morgengrauen', 'durchmachen', 'absacker'], w: { spaet: 4 } },
  { id: 'guenstig', label: 'günstig', kw: ['gunstig', 'billig', 'budget', 'student', 'pleite', 'preiswert'], w: { guenstig: 3 }, neg: { gehoben: 2 } },
  { id: 'schick', label: 'schick', kw: ['schick', 'edel', 'stilvoll', 'besonder', 'luxus', 'fein', 'elegant', 'geburtstag', 'jubil'], w: { schick: 3, gehoben: 2, cocktails: 1 } },
  { id: 'draussen', label: 'draussen', kw: ['draussen', 'terrasse', 'sonne', 'garten', 'sommer', 'aussicht', 'see', 'rooftop', 'dach'], w: { terrasse: 3, aussicht: 3, seesicht: 3 } },
  { id: 'spiele', label: 'Spielen', kw: ['spiel', 'games', 'flipper', 'arcade', 'quiz', 'karaoke', 'darts', 'casino'], w: { spiele: 4, quiz: 3, karaoke: 3 } },
  { id: 'laptop', label: 'Arbeiten', kw: ['laptop', 'arbeiten am', 'lernen', 'homeoffice', 'remote'], w: { laptop: 5, ruhig: 2, kaffee: 2 }, day: true },
  { id: 'vegan', label: 'vegan/vegi', kw: ['vegan', 'vegi', 'vegetar'], w: { vegan: 4 } },
];
const NUMWORDS = { zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwolf: 12, zwanzig: 20 };

const QUICK = [
  { label: 'Mit Kollegen essen & trinken', q: 'mit 6 Kollegen gemütlich etwas essen und trinken' },
  { label: 'Kaffee mit den Eltern', q: 'mit den Eltern ruhig einen Kaffee trinken' },
  { label: 'Erstes Date', q: 'erstes Date, gemütlich mit guten Drinks' },
  { label: 'Apéro mit Aussicht', q: 'Apéro draussen mit Aussicht' },
  { label: 'Tanzen bis spät', q: 'mit Freunden tanzen und feiern bis spät' },
];

function parseQuery(text) {
  const t = ' ' + norm(text).replace(/[^\p{L}\p{N}\s]/gu, ' ') + ' ';
  const hits = INTENTS.filter((it) => it.kw.some((k) => t.includes(norm(k))));
  // Gruppengrösse
  let size = null;
  const m = t.match(/(\d{1,2})\s*(personen|leute|leuten|kollegen|freunde|freundinnen|pers|p\b|gaste|stuck)?/);
  if (m && +m[1] >= 2 && +m[1] <= 60) size = +m[1];
  for (const [w, n] of Object.entries(NUMWORDS)) if (new RegExp(`\\b${w}\\b`).test(t)) size = size ?? n;
  if (/\bzu zweit\b|\bzu zwei\b/.test(t)) size = 2;
  // Tageszeit
  let time = null;
  if (/morgen|vormittag|fruh|zmorge|mittag|zmittag|nachmittag|tagsuber/.test(t)) time = 'tag';
  if (/abend|znacht|nach der arbeit|feierabend/.test(t)) time = 'abend';
  if (/nacht|spat|mitternacht|afterhour/.test(t)) time = 'nacht';
  return { hits, size, time, raw: text };
}

function scoreLoc(loc, q) {
  if (loc.status !== 'offen') return null;
  const tags = new Set(loc.tags);
  let s = 0; const matched = new Map();
  const add = (tag, w) => { if (tags.has(tag)) { s += w; if (w > 0) matched.set(tag, (matched.get(tag) || 0) + w); } };
  let calm = false, day = q.time === 'tag';
  for (const it of q.hits) {
    for (const [tag, w] of Object.entries(it.w)) add(tag, w);
    for (const [tag, w] of Object.entries(it.neg || {})) if (tags.has(tag)) s -= w;
    if (it.calm) calm = true; if (it.day) day = true;
  }
  const c = loc.quartett;
  if (calm && c) s += (5 - c.schlaegerei) * 0.6 + (5 - c.absturz) * 0.4;
  if (q.size) {
    if (q.size >= 5) { add('gruppe', 3); if (/klein/i.test(loc.highlights.join(' ') + loc.fazit)) s -= 2; }
    else if (q.size <= 2) { add('date', 0.5); }
  }
  const isClub = /club|klub|konzert/i.test(loc.kategorie);
  if (day) { if (isClub) s -= 6; add('tagsueber', 2); add('kaffee', 0.5); }
  if (q.time === 'nacht') add('spaet', 2);
  if (q.time === 'abend' && /^café$/i.test(loc.kategorie)) s -= 2;
  // essen gewünscht → Lokale ohne Essen leicht abwerten
  if (q.hits.some((h) => h.id === 'essen') && !tags.has('essen')) s -= 2;
  if (q.hits.some((h) => h.id === 'kaffee') && isClub) s -= 4;
  // Verlässlichkeit
  s += loc.verifiziert === 'hoch' ? 0.8 : loc.verifiziert === 'mittel' ? 0.3 : -1.5;
  // Freitext-Treffer im Namen/Highlights
  const words = norm(q.raw).split(/\s+/).filter((w) => w.length > 3);
  const hay = norm([loc.name, loc.kueche, loc.highlights.join(' '), loc.quartier].join(' '));
  for (const w of words) if (hay.includes(w)) s += 0.8;
  return { loc, score: s, matched };
}

function reasonFor(r) {
  const top = [...r.matched.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => TAG_TEXT[t]).filter(Boolean).slice(0, 3);
  const hl = r.loc.highlights[0];
  let txt = top.length ? top.join(', ') : 'solider Allrounder';
  txt = txt.charAt(0).toUpperCase() + txt.slice(1);
  return hl ? `${txt} – ${hl}.` : `${txt}.`;
}

function recommend(text) {
  const q = parseQuery(text);
  const understood = [...q.hits.map((h) => h.label)];
  if (q.size) understood.push(`${q.size} Personen`);
  if (q.time) understood.push({ tag: 'tagsüber', abend: 'abends', nacht: 'spät/nachts' }[q.time]);
  const ranked = DATA.map((l) => scoreLoc(l, q)).filter(Boolean).sort((a, b) => b.score - a.score);
  const best = ranked.filter((r) => r.score > 0).slice(0, 5);
  return { q, understood, best: best.length ? best : ranked.slice(0, 3) };
}

/* ---------- Rendering: Empfehlungen ---------- */
function priceStr(n) { return '●'.repeat(n) + '○'.repeat(4 - n); }
function metaLine(l) {
  return [l.kategorie, l.quartier.split(' (')[0], `Preis ${priceStr(l.preisniveau)}`].filter(Boolean).map(esc).join(' · ');
}

function runReco(text) {
  const box = $('#reco-results'); const hint = $('#reco-understood');
  if (!text.trim()) { box.innerHTML = ''; hint.hidden = true; return; }
  const { understood, best } = recommend(text);
  hint.hidden = false;
  hint.textContent = understood.length ? `Verstanden: ${understood.join(' · ')}` : 'Keine klaren Stichworte erkannt – hier allgemeine Tipps.';
  box.innerHTML = best.map((r, i) => `
    <li class="reco" tabindex="0" data-id="${esc(r.loc.id)}">
      <span class="rank">${i + 1}</span>
      <h3>${esc(r.loc.name)}</h3>
      <p class="why">${esc(reasonFor(r))}</p>
      <p class="meta">${metaLine(r.loc)}</p>
    </li>`).join('') || '<li class="empty">Nichts gefunden.</li>';
}

/* ---------- Rendering: Karteikarten ---------- */
const ART = (k) => {
  if (/club|klub/i.test(k)) return 'Club';
  if (/weinbar/i.test(k)) return 'Weinbar';
  if (/pub/i.test(k)) return 'Pub';
  if (/café|kaffee|cafe/i.test(k)) return 'Café';
  if (/restaurant|beiz|bistro|brauerei/i.test(k)) return 'Essen';
  if (/kultur|konzert|museum|casino/i.test(k)) return 'Kultur & Erlebnis';
  return 'Bar';
};
const FILTERS = {
  art: ['Café', 'Bar', 'Weinbar', 'Pub', 'Essen', 'Club', 'Kultur & Erlebnis'],
  preis: [['1', '●'], ['2', '●●'], ['3', '●●●'], ['4', '●●●●']],
  anlass: [['date', 'Date'], ['gruppe', 'Gruppe'], ['eltern', 'Eltern'], ['familie', 'Familie'], ['kollegen', 'Kollegen'], ['ruhig', 'Ruhig'],
    ['essen', 'Essen'], ['kaffee', 'Kaffee'], ['terrasse', 'Terrasse'], ['live_musik', 'Live-Musik'], ['tanzen', 'Tanzen'], ['spaet', 'Lange offen']],
  status: [['offen', 'Nur offene'], ['alle', 'Alle inkl. geschlossen']],
};
const state = { q: '', art: new Set(), preis: new Set(), anlass: new Set(), status: 'offen' };

function buildFilters() {
  document.querySelectorAll('[data-filter]').forEach((box) => {
    const key = box.dataset.filter;
    box.innerHTML = FILTERS[key].map((o) => {
      const [val, lab] = Array.isArray(o) ? o : [o, o];
      const on = key === 'status' ? state.status === val : state[key].has(val);
      return `<button type="button" class="chip" data-key="${key}" data-val="${esc(val)}" aria-pressed="${on}">${esc(lab)}</button>`;
    }).join('');
  });
}

function renderList() {
  const words = norm(state.q).split(/\s+/).filter(Boolean);
  const list = DATA.filter((l) => {
    if (state.status === 'offen' && l.status !== 'offen') return false;
    if (state.art.size && !state.art.has(ART(l.kategorie))) return false;
    if (state.preis.size && !state.preis.has(String(l.preisniveau))) return false;
    for (const a of state.anlass) if (!l.tags.includes(a)) return false;
    if (words.length) {
      const hay = norm([l.name, l.kurzname, l.aka, l.quartier, l.adresse, l.kueche, l.kategorie, l.highlights.join(' '), l.fazit, l.tags.join(' '), l.quartett?.kategorie, l.quartett?.code].join(' '));
      if (!words.every((w) => hay.includes(w))) return false;
    }
    return true;
  }).sort((a, b) => (a.quartett?.code || 'Z').localeCompare(b.quartett?.code || 'Z') || a.name.localeCompare(b.name));
  const nf = state.art.size + state.preis.size + state.anlass.size + (state.status !== 'offen' ? 1 : 0);
  $('#filter-count').textContent = nf ? `(${nf})` : '';
  $('#list-count').textContent = `${list.length} Lokal${list.length === 1 ? '' : 'e'}`;
  $('#list-results').innerHTML = list.map((l) => `
    <li class="card" tabindex="0" data-id="${esc(l.id)}">
      <h3><span>${esc(l.name)}</span><span class="code">${esc(l.quartett?.code || 'Neu')}</span></h3>
      <p class="meta">${metaLine(l)}</p>
      <p>${esc(l.fazit)}</p>
      <div class="tagline">${l.status !== 'offen' ? `<span class="tag closed">${l.status === 'umbenannt' ? 'umbenannt' : 'geschlossen'}</span>` : ''}${
        l.tags.filter((t) => FILTERS.anlass.some(([v]) => v === t)).slice(0, 4).map((t) => `<span class="tag">${esc(FILTERS.anlass.find(([v]) => v === t)[1])}</span>`).join('')}</div>
    </li>`).join('') || '<li class="empty">Keine Treffer – Filter lockern?</li>';
}

/* ---------- Detail ---------- */
function dots(n, max = 5) { return '●'.repeat(n) + '○'.repeat(max - n); }
function openDetail(id) {
  const l = DATA.find((x) => x.id === id); if (!l) return;
  const c = l.quartett;
  const ref = l.ersetztDurch ? DATA.find((x) => x.id === l.ersetztDurch) : null;
  const telHref = l.telefon ? 'tel:' + l.telefon.replace(/[^\d+]/g, '') : null;
  $('#detail-body').innerHTML = `
    <h2 id="d-title">${esc(l.name)}</h2>
    <p class="meta">${metaLine(l)}${l.aka ? ' · ' + esc(l.aka) : ''}</p>
    ${l.status !== 'offen' ? `<p class="warn">${l.status === 'umbenannt' ? 'Umbenannt' : 'Geschlossen'}${ref ? ` – heute: <a href="#" data-open="${esc(ref.id)}">${esc(ref.name)}</a>` : ''}</p>` : ''}
    <p class="fazit">${esc(l.fazit)}</p>
    <div class="actions">
      <a href="${esc(l.mapsUrl)}" target="_blank" rel="noopener">Karte</a>
      ${l.website ? `<a href="${esc(l.website)}" target="_blank" rel="noopener">Website</a>` : ''}
      ${telHref ? `<a href="${esc(telHref)}">Anrufen</a>` : ''}
    </div>
    <dl class="facts">
      <dt>Adresse</dt><dd>${esc(l.adresse || 'Unbekannt')}</dd>
      <dt>Quartier</dt><dd>${esc(l.quartier)}</dd>
      <dt>Küche</dt><dd>${esc(l.kueche || 'Unbekannt')}</dd>
      <dt>Offen</dt><dd>${esc(l.oeffnungszeiten || 'Unbekannt')}</dd>
      <dt>Reservation</dt><dd>${esc(l.reservation || 'Unbekannt')}</dd>
      <dt>Telefon</dt><dd>${esc(l.telefon || 'Unbekannt')}</dd>
      <dt>Highlights</dt><dd>${l.highlights.map(esc).join(' · ')}</dd>
      <dt>Passt zu</dt><dd>${l.tags.map((t) => TAG_TEXT[t]).filter(Boolean).map(esc).join(', ')}</dd>
      <dt>Datenlage</dt><dd>${{ hoch: 'gut verifiziert', mittel: 'teilweise verifiziert', niedrig: 'kaum verifizierbar' }[l.verifiziert]}</dd>
    </dl>
    ${c ? `<div class="qt"><h4>Quartett-Karte ${esc(c.code)} · ${esc(c.kategorie)}</h4>
      <div class="bar"><span>Eröffnungsjahr</span><span>${c.eroeffnung}</span></div>
      <div class="bar"><span>Letzte Runde</span><span>${esc(c.letzteRunde)} Uhr</span></div>
      <div class="bar"><span>Down Town Distanz</span><span>${c.distanzDowntownM} m</span></div>
      <div class="bar"><span>Preisklasse</span><span class="dots">${dots(c.preis)}</span></div>
      <div class="bar"><span>Schlägereipotenzial</span><span class="dots">${dots(c.schlaegerei)}</span></div>
      <div class="bar"><span>Absturzgefahr</span><span class="dots">${dots(c.absturz)}</span></div></div>`
      : l.quartettRef ? `<div class="qt"><h4>Nicht im Quartett</h4><p class="meta">Nachfolger der Karte ${esc(l.quartettRef)}.</p></div>` : `<div class="qt"><h4>Nicht im Quartett</h4><p class="meta">Manuell ergänzt.</p></div>`}
    ${l.quellen.length ? `<p class="src">Quellen: ${l.quellen.map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(new URL(u).hostname.replace('www.', ''))}</a>`).join(', ')}</p>` : ''}`;
  const d = $('#detail');
  if (!d.open) d.showModal();
  $('#detail-body').scrollTop = 0;
}

/* ---------- Events ---------- */
function setTab(which) {
  const reco = which === 'reco';
  $('#tab-reco').setAttribute('aria-selected', reco); $('#tab-list').setAttribute('aria-selected', !reco);
  $('#view-reco').hidden = !reco; $('#view-list').hidden = reco;
  history.replaceState(null, '', reco ? '#empfehlung' : '#lokale');
}

function bind() {
  $('#tab-reco').onclick = () => setTab('reco');
  $('#tab-list').onclick = () => setTab('list');
  const input = $('#reco-input');
  $('#reco-form').onsubmit = (e) => { e.preventDefault(); runReco(input.value); input.blur(); };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#reco-form').requestSubmit(); } });
  $('#quick-chips').innerHTML = QUICK.map((c, i) => `<button type="button" class="chip" data-i="${i}">${esc(c.label)}</button>`).join('');
  $('#quick-chips').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; input.value = QUICK[b.dataset.i].q; runReco(input.value); };

  $('#list-search').oninput = (e) => { state.q = e.target.value; renderList(); };
  $('#filter-toggle').onclick = () => { const f = $('#filters'); f.hidden = !f.hidden; $('#filter-toggle').setAttribute('aria-expanded', !f.hidden); };
  $('#filters').onclick = (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    const { key, val } = b.dataset;
    if (key === 'status') state.status = val; else state[key].has(val) ? state[key].delete(val) : state[key].add(val);
    buildFilters(); renderList();
  };
  $('#filter-reset').onclick = () => { state.art.clear(); state.preis.clear(); state.anlass.clear(); state.status = 'offen'; buildFilters(); renderList(); };

  const openFrom = (e) => { const el = e.target.closest('[data-id]'); if (el) openDetail(el.dataset.id); };
  for (const sel of ['#reco-results', '#list-results']) {
    $(sel).addEventListener('click', openFrom);
    $(sel).addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFrom(e); } });
  }
  const d = $('#detail');
  $('#detail-close').onclick = () => d.close();
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close();
    const a = e.target.closest('[data-open]'); if (a) { e.preventDefault(); openDetail(a.dataset.open); }
  });
  if (location.hash === '#lokale') setTab('list');
}

async function init() {
  try {
    const res = await fetch('data/locations.json');
    const json = await res.json();
    DATA = json.locations; META = json.meta;
  } catch (err) {
    $('#reco-results').innerHTML = '<li class="empty">Daten konnten nicht geladen werden.</li>';
    return;
  }
  bind(); buildFilters(); renderList();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('service-worker.js').catch(() => {});
}
init();

// Für Tests/Debugging in der Konsole
window.GF = { recommend: (t) => recommend(t).best.map((r) => [r.loc.name, +r.score.toFixed(1), reasonFor(r)]), parseQuery };
