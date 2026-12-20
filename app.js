/* Luzern Gastro-Finder – Karteikarten, Vanilla JS, kein Backend. */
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

/* ---------- Hilfsfunktionen ---------- */
function priceStr(n) { return '●'.repeat(n) + '○'.repeat(4 - n); }
function metaLine(l) {
  return [l.kategorie, l.quartier.split(' (')[0], `Preis ${priceStr(l.preisniveau)}`].filter(Boolean).map(esc).join(' · ');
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
function bind() {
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
  for (const sel of ['#list-results']) {
    $(sel).addEventListener('click', openFrom);
    $(sel).addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFrom(e); } });
  }
  const d = $('#detail');
  $('#detail-close').onclick = () => d.close();
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close();
    const a = e.target.closest('[data-open]'); if (a) { e.preventDefault(); openDetail(a.dataset.open); }
  });
}

async function init() {
  try {
    const res = await fetch('data/locations.json');
    const json = await res.json();
    DATA = json.locations; META = json.meta;
  } catch (err) {
    $('#list-results').innerHTML = '<li class="empty">Daten konnten nicht geladen werden.</li>';
    return;
  }
  bind(); buildFilters(); renderList();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('service-worker.js').catch(() => {});
}
init();

