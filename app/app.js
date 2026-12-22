/* MeteoSync – webapp (v1.8). Data alleen via textContent, geen externe scripts. */
'use strict';
(function () {
  const VERSIE = '2.10'; // gelijk houden met ?v= in index.html
  // ---------- vaste gegevens ----------
  const KLEUR = {
    'ECMWF IFS': '--model-ecmwf-ifs', 'ECMWF AIFS': '--model-ecmwf-aifs', 'ICON': '--model-icon',
    'KNMI Harmonie': '--model-knmi-harmonie', 'GFS': '--model-gfs', 'UKMO': '--model-ukmo',
    'ARPEGE': '--model-arpege', 'GEM': '--model-gem', 'JMA': '--model-jma',
    'Gemiddelde': '--model-gemiddelde', 'Gemeten': '--model-gemeten'
  };
  const VAR = {
    tmax: { naam: 'Max-temp', kort: 'max', eh: '°C', marge: '±1 °C', te: ['te koud', 'te warm'] },
    tmin: { naam: 'Min-temp', kort: 'min', eh: '°C', marge: '±1 °C', te: ['te koud', 'te warm'] },
    neerslag: { naam: 'Regen', kort: 'regen', eh: 'mm', te: ['te weinig regen', 'te veel regen'] },
    wind: { naam: 'Wind', kort: 'wind', eh: 'm/s', marge: '±1,5 m/s', te: ['te weinig wind', 'te veel wind'] },
    stoten: { naam: 'Windstoten', kort: 'stoten', eh: 'm/s', marge: '±3 m/s', te: ['te zwakke stoten', 'te harde stoten'] },
    zon: { naam: 'Zon', kort: 'zon', eh: 'uur', marge: '±1 uur', te: ['te weinig zon', 'te veel zon'] }
  };
  const MARGE = { tmax: 1, tmin: 1, neerslag: 1, wind: 1.5, stoten: 3, zon: 1 };
  const FILTER = { alle: 'Alle dagen', vorst: 'Vorst', zomers: 'Zomers warm', zware_neerslag: 'Zware regen', harde_wind: 'Harde wind', droog_rustig: 'Droog en rustig' };
  const SEIZOEN = { alle: 'Hele jaar', winter: 'Winter', lente: 'Lente', zomer: 'Zomer', herfst: 'Herfst' };
  const NB_REDEN = {
    buiten_bereik: 'voorspelt niet zo ver van tevoren', geen_waarde: 'geeft deze waarde niet',
    te_weinig_data: 'te weinig voorspellingen in deze periode', geen_data: 'geen voorspellingen in deze periode'
  };
  const PAD = {
    home: ['M5 12l-2 0l9 -9l9 9l-2 0', 'M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7', 'M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6'],
    vergelijk: ['M4 19l16 0', 'M4 15l4 -6l4 2l4 -5l4 4'],
    ranglijst: ['M12 15a3 3 0 1 0 6 0a3 3 0 1 0 -6 0', 'M13 17.5v4.5l2 -1.5l2 1.5v-4.5', 'M10 19h-5a2 2 0 0 1 -2 -2v-10c0 -1.1 .9 -2 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -1 1.73', 'M6 9l12 0', 'M6 12l3 0', 'M6 15l2 0'],
    historie: ['M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0', 'M12 7v5l3 3'],
    settings: ['M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065', 'M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0'],
    cloud: ['M6.657 18c-2.572 0 -4.657 -2.007 -4.657 -4.483c0 -2.475 2.085 -4.482 4.657 -4.482c.393 -1.762 1.794 -3.2 3.675 -3.773c1.88 -.572 3.956 -.193 5.444 1c1.488 1.19 2.162 3.007 1.77 4.769h.99c1.913 0 3.464 1.56 3.464 3.486c0 1.927 -1.551 3.487 -3.465 3.487h-11.878'],
    menu: ['M4 6l16 0', 'M4 12l16 0', 'M4 18l16 0'],
    bulb: ['M3 12h1m8 -9v1m8 8h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7', 'M9 16a5 5 0 1 1 6 0a3.5 3.5 0 0 0 -1 3a2 2 0 0 1 -4 0a3.5 3.5 0 0 0 -1 -3', 'M9.7 17l4.6 0'],
    info: ['M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0', 'M12 9h.01', 'M11 12h1v4h1'],
    chevron: ['M9 6l6 6l-6 6'], links: ['M15 6l-6 6l6 6'],
    check: ['M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', 'M9 12l2 2l4 -4'],
    alert: ['M12 9v4', 'M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z', 'M12 16h.01'],
    chart: ['M4 19l16 0', 'M4 15l4 -6l4 2l4 -5l4 4'],
    neer: ['M6 9l6 6l6 -6'],
    x: ['M18 6l-12 12', 'M6 6l12 12'],
    tmax: ['M8 13.5a4 4 0 1 0 4 0v-8.5a2 2 0 0 0 -4 0v8.5', 'M8 9l4 0', 'M16 9l6 0', 'M19 6l0 6'],
    tmin: ['M8 13.5a4 4 0 1 0 4 0v-8.5a2 2 0 0 0 -4 0v8.5', 'M8 9l4 0', 'M16 9l6 0'],
    neerslag: ['M7 18a4.6 4.4 0 0 1 0 -9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7', 'M11 13v2m0 3v2m4 -5v2m0 3v2'],
    wind: ['M5 8h8.5a2.5 2.5 0 1 0 -2.34 -3.24', 'M3 12h15.5a2.5 2.5 0 1 1 -2.34 3.24', 'M4 16h5.5a2.5 2.5 0 1 1 -2.34 3.24'],
    stoten: ['M6 3v18', 'M6 11l12 -1v-4l-12 -1', 'M10 5.5v5', 'M14 6v4', 'M4 21h4'],
    zon: ['M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0', 'M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7']
  };

  // ---------- hulpjes ----------
  const NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'style') e.style.cssText = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return e;
  }
  function svg(tag, attrs, ...kids) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) e.setAttribute(k, v);
    for (const c of kids.flat()) if (c != null) e.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return e;
  }
  function ico(naam, cls) {
    return svg('svg', { class: 'ico' + (cls ? ' ' + cls : ''), viewBox: '0 0 24 24', 'aria-hidden': 'true' }, PAD[naam].map(d => svg('path', { d })));
  }
  const kleur = m => `var(${KLEUR[m] || '--marine'})`;
  const kortNaam = m => m === 'KNMI Harmonie' ? 'Harmonie' : m;
  const nf = d => new Intl.NumberFormat('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const NF = [nf(0), nf(1), nf(2)];
  function getal(x, d = 1) { return x == null ? 'n.b.' : NF[d].format(x).replace('-', '−'); }
  function teken(x, d = 1) { return x == null ? 'n.b.' : (x > 0 ? '+' : x < 0 ? '−' : '±') + NF[d].format(Math.abs(x)); }
  const datum = s => new Date(s + 'T12:00:00Z');
  const dgnK = n => `${n} ${+n === 1 ? 'dg' : 'dgn'}`, dgnL = n => `${n} ${+n === 1 ? 'dag' : 'dagen'}`;
  const fmtLang = s => new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(datum(s));
  const fmtKort = s => new Intl.DateTimeFormat('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(datum(s)).replace('.', '');
  const fmtStempel = s => { const d = new Date(String(s).replace(/T(\d\d:\d\d)Z$/, 'T$1:00Z')); return isNaN(d) ? s : new Intl.DateTimeFormat('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(d); };
  const vandaagIso = () => new Date().toISOString().slice(0, 10);
  const plusDag = (s, n) => { const d = datum(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

  // eenheden (alleen wind en stoten kunnen wisselen)
  function windWaarde(x, fout) {
    if (x == null) return 'n.b.';
    const e = inst.wind;
    if (e === 'kmh') return getal(x * 3.6, fout ? 1 : 0) + ' km/u';
    if (e === 'bft' && !fout) return bft(x) + ' Bft';
    return getal(x, 1) + ' m/s';
  }
  function bft(v) { const g = [0.3, 1.6, 3.4, 5.5, 8, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7]; let b = 0; while (b < g.length && v >= g[b]) b++; return b; }
  function waarde(v, x, fout) {
    if (v === 'wind' || v === 'stoten') return windWaarde(x, fout);
    if (x == null) return 'n.b.';
    if (v === 'neerslag') return getal(x, 1) + ' mm';
    if (v === 'zon') return getal(x, 1) + ' uur';
    return getal(x, 1) + ' °C';
  }

  // ---------- instellingen (localStorage, met vangnet) ----------
  const STANDAARD = { modellen: ['ECMWF IFS', 'ICON', 'GFS', 'KNMI Harmonie'], periode: '30', dag: '1', wind: 'ms' };
  let inst = Object.assign({}, STANDAARD);
  try { Object.assign(inst, JSON.parse(localStorage.getItem('meteosync-inst') || '{}')); } catch (e) { /* geen opslag */ }
  function bewaar() { try { localStorage.setItem('meteosync-inst', JSON.stringify(inst)); } catch (e) { /* geen opslag */ } }

  // ---------- data ----------
  let S = null, STATUS = null, FOUT = null;
  const dagCache = {};
  async function laad() {
    try {
      const [a, b] = await Promise.all([
        fetch('data/scores.json', { cache: 'no-cache' }),
        fetch('data/status.json', { cache: 'no-cache' }).catch(() => null)
      ]);
      if (!a.ok) throw new Error('scores ' + a.status);
      S = await a.json();
      if (b && b.ok) STATUS = await b.json();
    } catch (e) { FOUT = e; }
    toon();
  }
  async function laadDag(d) {
    if (!dagCache[d]) dagCache[d] = fetch('data/dag/' + d + '.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
    return dagCache[d];
  }
  let GESCH = null;
  function laadGesch() { if (!GESCH) GESCH = fetch('data/geschiedenis.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null); return GESCH; }
  const cel = (p, f, h, v) => (((S.ranglijst[p] || {})[f] || {})[h] || {})[v];
  const modellenZonderGem = c => (c && c.rij ? c.rij.filter(r => r.m !== 'Gemiddelde') : []);

  // ---------- opbouw scherm ----------
  const SCHERMEN = [['vandaag', 'Vandaag', 'home'], ['vergelijk', 'Vergelijk', 'vergelijk'], ['ranglijst', 'Ranglijst', 'ranglijst'], ['historie', 'Historie', 'historie']];
  const root = document.getElementById('app');
  let staat = { vergelijk: { dag: null, h: '1', var: 't', aan: null, focus: null, vol: false }, ranglijst: { p: null, h: null, v: 'tmax', f: 'alle', s: 'alle', alles: false, breed: null, laatst: null }, historie: { p: null, v: 'tmax', gm: null, gw: 'afw', gn: 14, openH: false, af: null, vol: false }, vandaag: { alles: false, i: null, scroll: 0, open: false }, puls: null };

  function route() { const h = (location.hash || '#vandaag').slice(1).split('/'); return { scherm: h[0] || 'vandaag', arg: h[1] }; }
  // hetzelfde element groeit: ranglijstregel ↔ modeldetail (View Transitions; zonder ondersteuning direct)
  let vorig = route().scherm, vanScherm = null;
  window.addEventListener('hashchange', () => {
    const nu = route().scherm, ga = () => { toon(); window.scrollTo(0, 0); };
    const vt = (nu === 'model' || vorig === 'model') && document.startViewTransition && !minderBeweging();
    vanScherm = vorig; vorig = nu;
    if (vt) document.startViewTransition(ga); else ga();
  });

  function kop(titel, sub, terug) {
    return el('header', { class: 'kop' },
      terug ? el('button', { class: 'icoknop', style: 'margin:0 0 0 -10px', type: 'button', 'aria-label': 'Terug', onclick: () => { if (vanScherm && vanScherm !== 'model') history.back(); else location.hash = terug; } }, ico('links'))
        : el('button', { class: 'icoknop', style: 'margin:0 0 0 -10px', type: 'button', 'aria-label': 'Menu', 'aria-haspopup': 'dialog', onclick: e => lade(e.currentTarget) }, ico('menu')),
      el('div', null, el('h1', null, titel), sub ? el('p', { class: 'meta' }, sub) : null));
  }
  // uitschuifmenu links (zoals FitSync): bijzaken die niet in de onderbalk horen
  function lade(knop) {
    const nu = route().scherm;
    const dicht = () => { dim.remove(); paneel.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', toets); if (knop && knop.isConnected) knop.focus(); };
    const item = (href, i, naam, id) => el('a', { href, 'aria-current': nu === id ? 'page' : 'false', onclick: dicht }, ico(i), naam);
    const dim = el('div', { class: 'dim', 'aria-hidden': 'true', onclick: dicht });
    const paneel = el('nav', { class: 'lade', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Menu' },
      el('p', { class: 'titel' }, 'MeteoSync'),
      item('#uitleg', 'info', 'Hoe werkt MeteoSync?', 'uitleg'),
      item('#instellingen', 'settings', 'Instellingen', 'instellingen'),
      el('a', { href: '#wens', 'aria-current': nu === 'wens' ? 'page' : 'false', onclick: () => { if (nu !== 'wens') wensVan = location.hash || '#vandaag'; dicht(); } }, ico('bulb'), 'Wens of verbetering'),
      el('p', { class: 'voet' }, (S ? 'Bijgewerkt ' + fmtStempel(S.berekend) + ' · ' : '') + 'versie ' + VERSIE));
    function toets(e) {
      if (e.key === 'Escape') return dicht();
      if (e.key !== 'Tab') return;
      const f = paneel.querySelectorAll('a'), eerste = f[0], laatste = f[f.length - 1];
      if (e.shiftKey && document.activeElement === eerste) { e.preventDefault(); laatste.focus(); }
      else if (!e.shiftKey && document.activeElement === laatste) { e.preventDefault(); eerste.focus(); }
    }
    document.body.append(dim, paneel);
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', toets);
    paneel.querySelector('a').focus();
  }
  function nav(actief) {
    return el('nav', { class: 'nav', 'aria-label': 'Schermen' }, SCHERMEN.map(([id, naam, i]) =>
      el('a', { href: '#' + id, 'aria-current': id === actief ? 'page' : 'false' }, el('span', { class: 'pil' }, ico(i)), naam)));
  }
  function statusMelding() {
    let tekst = null;
    if (FOUT) tekst = 'De gegevens konden niet geladen worden. Controleer je verbinding en probeer het later opnieuw.';
    else if (STATUS) {
      const laatst = new Date(String(STATUS.laatste_run || '').replace(/T(\d\d:\d\d)Z$/, 'T$1:00Z'));
      const oud = !isNaN(laatst) && (Date.now() - laatst) > 30 * 3600e3;
      if (oud) tekst = `Gegevens zijn niet bijgewerkt sinds ${fmtStempel(STATUS.laatste_run)}. Je ziet de laatste stand. Het wordt opnieuw geprobeerd.`;
      else if ((STATUS.meldingen || []).length) {
        const wie = [...new Set(STATUS.meldingen.map(m => { const x = /^(.+?) (\d{4}-\d{2}-\d{2})/.exec(m); return x ? `${kortNaam(x[1])} (run ${fmtKort(x[2])})` : null; }).filter(Boolean))];
        tekst = `Nog niet binnen: ${wie.length ? wie.join(', ') : STATUS.meldingen.length + ' voorspelling(en)'}. Dit wordt bij de volgende ophaalronde automatisch opnieuw geprobeerd.`;
      }
    }
    if (!tekst) return null;
    let weg = null;
    try { weg = localStorage.getItem('meteosync-melding-weg'); } catch (e) { /* geen opslag */ }
    if (!FOUT && weg === tekst) return null;  // zelfde melding al weggeklikt; een nieuwe melding verschijnt wel
    const blok = el('div', { class: 'melding', role: 'status', style: 'align-items:flex-start' }, ico('alert', 'sm'), el('span', { style: 'flex:1' }, tekst),
      FOUT ? null : el('button', { type: 'button', class: 'sluit', 'aria-label': 'Melding sluiten', title: 'Sluiten', onclick: () => {
        try { localStorage.setItem('meteosync-melding-weg', tekst); } catch (e) { /* geen opslag */ }
        blok.remove(); } }, ico('x', 'sm')));
    return blok;
  }
  function seg(opties, huidig, kies, label) {
    return el('div', { class: 'seg', role: 'group', 'aria-label': label }, opties.map(([w, t, a]) =>
      el('button', { type: 'button', 'aria-pressed': String(w === huidig), ...(a ? { 'aria-label': a } : {}), onclick: () => kies(w) }, t)));
  }
  function kiezer(label, opties, huidig, kies) {
    return el('label', { class: 'kiezer' }, label,
      el('select', { onchange: e => kies(e.target.value) }, opties.map(([w, t]) => el('option', { value: w, selected: w === huidig }, t))));
  }
  function varRij(huidig, kies) {
    return el('div', { class: 'icoonrij', role: 'group', 'aria-label': 'Weervariabele' }, Object.entries(VAR).map(([k, v]) =>
      el('button', { type: 'button', 'aria-pressed': String(k === huidig), title: v.naam, onclick: () => kies(k) }, ico(k), el('span', null, v.kort))));
  }
  // rand rechts als er nog meer te scrollen valt
  function schaduwRand(e) {
    const zet = () => e.classList.toggle('meer', e.scrollLeft + e.clientWidth < e.scrollWidth - 4);
    zet(); e.addEventListener('scroll', zet, { passive: true });
  }
  function leeg(titel, tekst, actie) {
    return el('div', { class: 'leeg' }, ico('chart'), el('p', { class: 'h2' }, titel), el('p', { class: 'meta' }, tekst),
      actie ? el('button', { class: 'lnk', type: 'button', onclick: actie[1] }, actie[0]) : null);
  }

  // ---------- v1.8: kern, bron, nadruk, skeletten ----------
  const minderBeweging = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function geleden(s) {
    const d = new Date(String(s || '').replace(/T(\d\d:\d\d)Z$/, 'T$1:00Z'));
    if (isNaN(d)) return 'onbekend';
    const min = Math.max(0, Math.round((Date.now() - d) / 6e4));
    return min < 60 ? `${min} min geleden` : min < 48 * 60 ? `${Math.round(min / 60)} u geleden` : `${Math.round(min / 1440)} dagen geleden`;
  }
  function bronRegel() {
    return el('p', { class: 'meta' }, `Open-Meteo en KNMI Twente · bijgewerkt ${geleden((STATUS && STATUS.laatste_run) || S.berekend)} · metingen t/m ${fmtKort(S.metingen_tot)}`);
  }
  // kern: het ene getal of de ene status waarvoor je komt (één koperaccent per scherm)
  function kern(label, groot, sub, o = {}) {
    return el('section', { class: 'kern' + (o.puls ? ' tik' : ''), 'aria-label': label, style: o.naam ? 'view-transition-name:' + o.naam : null },
      el('p', { class: 'meta' }, label),
      el('p', { class: 'kerngetal' }, groot, o.label ? el('span', { class: 'label', style: 'margin-left:8px;vertical-align:middle' }, o.label) : null),
      sub ? el('p', { style: 'margin:0;font-size:14px;line-height:20px' }, sub) : null);
  }
  // kern als zin (zoals de schetsen: eerst het antwoord in gewone taal)
  function kernZin(label, zin, meta, o = {}) {
    return el('section', { class: 'kern' + (o.puls ? ' tik' : ''), 'aria-label': label },
      el('p', { class: 'kernzin' }, zin, o.label ? el('span', { class: 'label', style: 'margin-left:6px' }, o.label) : null),
      meta ? el('p', { class: 'meta', style: 'margin:0' }, meta) : null);
  }
  const vet = t => el('b', { style: 'font-weight:500;color:var(--marine)' }, t);
  function skelet(soort) {
    if (soort === 'kern') return el('div', { class: 'skelet', style: 'height:84px', 'aria-hidden': 'true' });
    if (soort === 'staven') return el('div', { class: 'skelet skelet--vorm', 'aria-label': 'Laden' }, [62, 70, 78, 86, 94].map(w => el('span', { style: `width:${w}%` })));
    return el('div', { class: 'skelet skelet--vorm', 'aria-label': 'Laden' }, svg('svg', { viewBox: '0 0 340 150', class: 'grafiek', 'aria-hidden': 'true' },
      svg('path', { d: 'M10 110 C80 60 150 50 220 70 S300 40 330 30', fill: 'none', stroke: 'var(--disabled-surface)', 'stroke-width': 6, 'stroke-linecap': 'round' }),
      svg('line', { x1: 10, x2: 330, y1: 140, y2: 140, stroke: 'var(--disabled-surface)', 'stroke-width': 3 })));
  }
  // nadruk: één model in eigen kleur, de rest in stone; volle kleuren alleen bij "Zelf vergelijken"
  const ZWAK = ['GFS', 'JMA', 'Gemiddelde'];
  function lijnKleur(m, focus, vol) { return m === 'Gemeten' || m === 'Gemiddelde' || vol || m === focus ? kleur(m) : 'var(--stone)'; }
  const labelKleur = m => ZWAK.includes(m) || m === 'Gemeten' ? 'var(--ink)' : kleur(m);
  function afwTekst(v, a) { return a == null ? 'n.b.' : (a > 0 ? '+' : a < 0 ? '−' : '±') + waarde(v, Math.abs(a), true); }
  // neutrale afwijkingsstaaf (geen goed/fout-kleur: richting is niet goed of slecht)
  function afwRij(naam, a, tekst, max, grijs) {
    const breed = Math.min(1, Math.abs(a) / max) * 45;
    return el('div', { class: 'rij', style: 'flex-wrap:wrap;padding-top:6px;padding-bottom:6px' + (grijs ? ';color:var(--ink-muted)' : '') },
      el('span', { class: 'naam' }, naam), el('span', { class: 'num', style: 'font-weight:500' }, tekst),
      el('div', { style: 'flex-basis:100%;height:8px;position:relative;margin-top:4px', 'aria-hidden': 'true' },
        el('div', { style: 'position:absolute;left:50%;top:0;bottom:0;width:1px;background:var(--ink)' }),
        el('div', { style: `position:absolute;top:1px;height:6px;background:var(--stone-deep);${a >= 0 ? 'left:50%' : 'right:50%'};width:${breed}%` })));
  }
  // fout per dag vooruit (voorspelafstand)
  const GRENS = v => v === 'neerslag' ? 80 : MARGE[v];
  const binnenGrens = (v, w) => v === 'neerslag' ? w >= GRENS(v) - 1e-9 : w <= GRENS(v) + 1e-9;
  const grensTekst = v => v === 'neerslag' ? '80% nat/droog goed' : VAR[v].marge.replace('±', '');
  function binnenTot(reeks, v) { let t = 0; for (let k = 0; k < 10; k++) { if (!reeks || reeks[k] == null || !binnenGrens(v, reeks[k])) break; t = k + 1; } return t; }
  function afstandData(p, v) {
    const d = {};
    for (const m of S.modellen) d[m] = Array.from({ length: 10 }, (_, k) => {
      const c = cel(p, 'alle', String(k + 1), v), r = c && c.rij ? c.rij.find(x => x.m === m) : null;
      return r ? (v === 'neerslag' ? r.goed : r.mae) : null;
    });
    return d;
  }
  function afstandGrafiek(data, v, focus, vol, o = {}) {
    const W = 340, H = 190, L = 8, R = 92, T = 16, B = 24;
    const namen = (vol ? inst.modellen.concat('Gemiddelde') : Object.keys(data)).filter(m => data[m] && data[m].some(x => x != null));
    const alle = namen.flatMap(m => data[m]).filter(x => x != null).concat(GRENS(v));
    let lo = 0, hi = Math.max(...alle) * 1.1;
    if (v === 'neerslag') { lo = Math.max(0, Math.floor(Math.min(...alle) / 10) * 10 - 5); hi = 100; }
    const x = k => L + k / 9 * (W - L - R), y = w => T + (hi - w) / (hi - lo || 1) * (H - T - B);
    const f = focus && data[focus] ? binnenTot(data[focus], v) : 0;
    const g = svg('svg', { class: 'grafiek', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${VAR[v].naam} per aantal dagen van tevoren. ` + (focus ? `${focus}: ${data[focus].map((w, k) => w == null ? null : `${k + 1} ${k ? 'dagen' : 'dag'} ${getal(w, v === 'neerslag' ? 0 : 1)}`).filter(Boolean).join(', ')}. Grens ${grensTekst(v)}.` : '') });
    g.append(svg('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, stroke: 'var(--ink)', 'stroke-width': 2 }));
    [0, 2, 4, 6, 9].forEach(k => g.append(svg('text', { x: x(k), y: H - 6, class: 'as', 'text-anchor': k === 0 ? 'start' : 'middle' }, k === 0 ? '1 dg' : String(k + 1))));
    g.append(svg('line', { x1: L, x2: W - R, y1: y(GRENS(v)), y2: y(GRENS(v)), stroke: 'var(--ink)', 'stroke-width': 1, 'stroke-dasharray': '4 3' }));
    const volgorde = namen.filter(m => m !== focus && m !== 'Gemiddelde').concat(namen.includes('Gemiddelde') ? ['Gemiddelde'] : [], focus && namen.includes(focus) && focus !== 'Gemiddelde' ? [focus] : []);
    const eind = [{ m: '_grens', y: y(GRENS(v)), t: 'grens ' + (v === 'neerslag' ? '80%' : grensTekst(v)) }];
    for (const m of volgorde) {
      const r = data[m]; let d = '', pen = false, n = 0;
      r.forEach((w, k) => { if (w == null) { pen = false; return; } d += (pen ? 'L' : 'M') + x(k).toFixed(1) + ' ' + y(w).toFixed(1); pen = true; n++; });
      const sterk = vol || m === focus;
      if (n > 1) g.append(svg('path', { d, fill: 'none', stroke: lijnKleur(m, focus, vol), 'stroke-width': sterk ? 2.5 : m === 'Gemiddelde' ? 1.5 : 1.25, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': m === 'Gemiddelde' ? '2 4' : null }));
      else if (n === 1) { const k = r.findIndex(w => w != null); g.append(svg('circle', { cx: x(k), cy: y(r[k]), r: sterk ? 4 : 2.5, fill: lijnKleur(m, focus, vol) })); }
      if (!vol && o.kies && m !== 'Gemiddelde' && n > 1) {
        const p = svg('path', { d, fill: 'none', stroke: 'transparent', 'stroke-width': 14, style: 'cursor:pointer;pointer-events:stroke' }, svg('title', null, kortNaam(m)));
        p.addEventListener('click', () => o.kies(m)); g.append(p);
      }
      const k = r.length - 1 - [...r].reverse().findIndex(w => w != null);
      if ((sterk || m === 'Gemiddelde') && r[k] != null) eind.push({ m, y: y(r[k]), t: (m === 'Gemiddelde' ? 'Gem.' : kortNaam(m)) + ' ' + (v === 'neerslag' ? getal(r[k], 0) + '%' : getal(r[k])) });
    }
    if (f > 0) g.append(svg('circle', { cx: x(f - 1), cy: y(data[focus][f - 1]), r: 5, fill: o.koper === false ? kleur(focus) : 'var(--copper)', stroke: 'var(--surface)', 'stroke-width': 1.5 }));
    eind.sort((a, b) => a.y - b.y);
    for (let k = 1; k < eind.length; k++) if (eind[k].y - eind[k - 1].y < 14) eind[k].y = eind[k - 1].y + 14;
    for (const e of eind) g.append(svg('text', { x: W - R + 6, y: e.y + 4, class: e.m === '_grens' ? 'as' : 'waarde', style: e.m === '_grens' || e.m === 'Gemiddelde' ? null : 'fill:' + labelKleur(e.m) }, e.t));
    return g;
  }

  function toon() {
    const { scherm, arg } = route();
    root.replaceChildren();
    const titels = { vandaag: 'MeteoSync', vergelijk: 'Vergelijk', ranglijst: 'Ranglijst', historie: 'Historie', instellingen: 'Instellingen', uitleg: 'Hoe werkt MeteoSync?', wens: 'Wens of verbetering', model: kortNaam(decodeURIComponent(arg || '')) || 'Model' };
    const subs = { vandaag: 'KNMI Twente · ' + fmtLang(vandaagIso()), vergelijk: 'Voorspelling naast meting', ranglijst: 'Wie zat het dichtst bij?', historie: 'Hoe goed waren de modellen?', instellingen: 'Modellen en weergave', uitleg: 'Scores en bronnen', wens: 'Komt maandag op de wensenlijst', model: 'Hoe betrouwbaar is dit model?' };
    const s = titels[scherm] ? scherm : 'vandaag';
    const hSub = s === 'historie' && SUBH[arg] ? SUBH[arg] : null;
    root.append(kop(hSub || titels[s], hSub ? 'Historie' : subs[s], hSub ? '#historie' : s === 'model' ? '#ranglijst' : s === 'wens' ? wensVan : s === 'instellingen' || s === 'uitleg' ? '#vandaag' : null));
    const main = el('main', { id: 'inhoud' });
    root.append(main);
    const m = statusMelding();
    if (m) main.append(m);
    if (!S && !FOUT) main.append(skelet('kern'), skelet('staven'));
    else if (S) ({ vandaag, vergelijk, ranglijst, historie, instellingen, uitleg: hoeWerkt, wens: wensScherm, model })[s](main, arg);
    root.append(nav(s === 'instellingen' || s === 'uitleg' || s === 'wens' ? null : s === 'model' ? 'ranglijst' : s));
    document.title = s === 'vandaag' ? 'MeteoSync' : titels[s] + ' · MeteoSync';
  }

  // ---------- Vandaag (met vooruitblik 10 dagen) ----------
  function weerIco(g) { return g.neerslag != null && g.neerslag >= 1 ? 'neerslag' : g.zon != null && g.zon >= 5 ? 'zon' : 'cloud'; }
  function dagNaam(d) { const t = vandaagIso(); return d === t ? 'Vandaag' : d === plusDag(t, 1) ? 'Morgen' : null; }
  function vandaag(main) {
    const v = S.vandaag;
    if (!v) { main.append(leeg('Nog geen voorspellingen', 'Zodra de eerste modelrun binnen is, verschijnt hier de verwachting.')); return; }
    const V = v.vooruit, st = staat.vandaag;
    const nDag = V ? V.datums.length : 1;
    if (st.i == null) st.i = V ? Math.max(0, V.datums.indexOf(vandaagIso())) : 0;  // bij openen: vandaag
    st.i = Math.min(st.i, nDag - 1);
    const i = st.i, h = i + 1;
    const d = V ? V.datums[i] : v.morgen;
    const MOD = S.modellen.filter(m => m !== 'Gemiddelde');
    const g = {}, rijen = [];
    if (V) {
      for (const k of Object.keys(VAR)) g[k] = (V.gemiddelde[k] || [])[i];
      for (const m of MOD) { const r = V.modellen[m]; rijen.push(r ? Object.assign({ m }, ...Object.keys(VAR).map(k => ({ [k]: r[k][i] }))) : { m, ontbreekt: true }); }
    } else {
      for (const k of Object.keys(VAR)) g[k] = v.gemiddelde[k] ? v.gemiddelde[k].waarde : null;
      rijen.push(...v.per_model);
    }
    const metT = rijen.filter(r => r.tmax != null);
    const c = cel('30', 'alle', String(h), 'tmax');
    const beste = modellenZonderGem(c)[0];
    const minDagen = S.min_dagen || 20;

    // bovenblok (v2.3): klein, onze verwachting voor de gekozen dag (besluit 16 dec)
    const kans = V && V.kans ? V.kans[i] : null, dagdeel = V && V.dagdeel ? V.dagdeel[i] : null;
    const nat = x => x != null && x >= 0.2;  // daaronder: droog (zelfde regel als de 10 dagen)
    const regen = g.neerslag == null ? null : nat(g.neerslag) ? `${getal(g.neerslag)} mm` + (kans != null ? ` · ${kans}%` : '') : 'droog';
    const DEEL = { nacht: '’s nachts', ochtend: '’s ochtends', middag: '’s middags', avond: '’s avonds' };
    let zin = g.neerslag == null ? '' : nat(g.neerslag) ? (g.neerslag >= 1 ? 'Regen' : 'Af en toe een bui') + (dagdeel ? `, vooral ${DEEL[dagdeel]}.` : '.')
      : g.zon != null && g.zon >= 5 ? 'Droog en zonnig.' : 'Droog, weinig zon.';
    const iVd = V ? V.datums.indexOf(vandaagIso()) : -1;
    if (iVd >= 0 && i !== iVd && g.tmax != null && V.gemiddelde.tmax[iVd] != null) {
      const vs = g.tmax - V.gemiddelde.tmax[iVd];
      if (Math.abs(vs) >= 3) zin += vs < 0 ? ' Kouder dan vandaag.' : ' Warmer dan vandaag.';
    }
    const naam = dagNaam(d);
    const oudeRun = v.run < plusDag(vandaagIso(), -1) ? `run van ${fmtKort(v.run)}` : v.run < vandaagIso() ? 'run van gisteren · nieuwe na 11:00' : 'run van vannacht';
    const groot = svg('svg', { class: 'ico wi', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, PAD[weerIco(g)].map(p => svg('path', { d: p })));
    // chip "Vandaag" heeft een vaste plek rechts naast ⓘ; op vandaag onzichtbaar, zodat niets verspringt (wens #2)
    const opVandaag = !(iVd >= 0 && i !== iVd);
    const terug = el('button', { type: 'button', class: 'chip terug' + (opVandaag ? ' verborgen' : ''), 'aria-hidden': opVandaag ? 'true' : null, tabindex: opVandaag ? '-1' : null, onclick: () => { if (iVd >= 0) { st.i = iVd; toon(); } } }, ico('links', 'sm'), 'Vandaag');
    const info = el('button', { type: 'button', class: 'infoknop', 'aria-label': 'Waarom deze verwachting?', onclick: e => waarom(e.currentTarget) }, ico('info'));
    main.append(el('section', { class: 'held3', 'aria-label': 'Onze verwachting' }, groot,
      el('p', { class: 'meta hk' }, el('span', { class: 'hkt' }, (naam ? naam + ' · ' : '') + fmtLang(d)), terug), info,
      el('p', { class: 'temp' }, el('b', null, g.tmax != null ? getal(g.tmax, 0) + '°' : 'n.b.'), el('small', null, g.tmin != null ? getal(g.tmin, 0) + '°' : 'n.b.'), regen ? el('span', { class: 'regen' }, regen) : null),
      zin ? el('p', { class: 'zin' }, zin) : null));

    // ⓘ-onderblad: waarom deze verwachting (beste model, spreiding, wind, zon)
    function waarom(knop) {
      const dicht = () => { dim.remove(); blad.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', toets); if (knop.isConnected) knop.focus(); };
      const toets = e => { if (e.key === 'Escape') dicht(); };
      const hDag = Math.max(1, Math.round((datum(d) - datum(v.run)) / 864e5));
      const cb = cel('30', 'alle', String(Math.min(10, hDag)), 'tmax'), b = modellenZonderGem(cb)[0];
      const tx = metT.map(r => r.tmax), rij = (k, w) => el('li', null, el('span', null, k), el('b', null, w));
      const dim = el('div', { class: 'dim', 'aria-hidden': 'true', onclick: dicht });
      const blad = el('div', { class: 'blad', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'bladtitel' },
        el('div', { class: 'greep', 'aria-hidden': 'true' }),
        el('h2', { class: 'h2', id: 'bladtitel' }, `Waarom ${g.tmax != null ? getal(g.tmax, 0) : 'n.b.'}° / ${g.tmin != null ? getal(g.tmin, 0) : 'n.b.'}°?`),
        el('p', { class: 'zin' }, `Onze verwachting is het gemiddelde van ${metT.length} modellen.`,
          b ? [' Het betrouwbaarst ' + (hDag === 1 ? '1 dag' : hDag + ' dagen') + ' van tevoren is ', el('b', { style: 'font-weight:500' }, b.m), cb.weinig ? ' (nog weinig dagen gemeten).' : '.'] : ''),
        el('ul', { class: 'feiten' },
          tx.length >= 2 ? rij('Modellen lopen uiteen', `${getal(Math.min(...tx), 0)} tot ${getal(Math.max(...tx), 0)}°`) : null,
          rij('Neerslag', g.neerslag != null ? getal(g.neerslag) + ' mm' : 'n.b.'),
          rij('Kans op regen', kans != null ? kans + '%' : 'nog niet bekend'),
          rij('Wind', windWaarde(g.wind)), rij('Zon', g.zon != null ? getal(g.zon, 1) + ' uur' : 'n.b.')),
        el('p', { class: 'meta' }, 'Kans op regen: uit 51 ECMWF-berekeningen'),
        el('a', { class: 'rij', href: '#ranglijst', onclick: dicht }, el('span', { class: 'naam' }, 'Ranglijst bekijken'), ico('chevron', 'sm')),
        el('button', { type: 'button', class: 'lnk', onclick: dicht }, 'Sluiten'));
      document.body.append(dim, blad);
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', toets);
      blad.querySelector('a').focus();
    }

    const onzeBron = el('p', { class: 'meta' }, `Onze verwachting: gemiddelde van ${metT.length} modellen · ${oudeRun}`);
    // vooruitblik
    if (V) {
      const spreid = V.datums.map((x, k) => { const a = MOD.map(m => V.modellen[m] ? V.modellen[m].tmax[k] : null).filter(w => w != null); return a.length >= 2 ? [Math.min(...a), Math.max(...a)] : null; });
      const alle = spreid.filter(Boolean).flat().concat(V.gemiddelde.tmax.filter(w => w != null));
      const sLo = Math.min(...alle), sHi = Math.max(...alle), pc = w => ((w - sLo) / ((sHi - sLo) || 1) * 100).toFixed(1);
      const strip = el('div', { class: 'strip10', role: 'group', 'aria-label': 'Kies een dag' }, V.datums.map((x, k) => {
        const tx = V.gemiddelde.tmax[k], tn = V.gemiddelde.tmin[k], rr = V.gemiddelde.neerslag[k], sp = spreid[k], ks = V.kans ? V.kans[k] : null;
        const wi = svg('svg', { class: 'ico', viewBox: '0 0 24 24', 'aria-hidden': 'true', style: 'width:18px;height:18px;color:var(--marine-mid)' }, PAD[weerIco({ neerslag: rr, zon: V.gemiddelde.zon ? V.gemiddelde.zon[k] : null })].map(p => svg('path', { d: p })));
        return el('button', { type: 'button', class: 'dag2', 'aria-pressed': String(k === i), 'aria-label': `${fmtLang(x)}: max ${tx != null ? getal(tx, 0) : 'onbekend'}, min ${tn != null ? getal(tn, 0) : 'onbekend'} graden, ${nat(rr) ? getal(rr) + ' millimeter regen' + (ks != null ? `, kans ${ks} procent` : '') : 'droog'}`, onclick: () => { st.i = k; toon(); } },
          el('span', { class: 'dn' }, fmtKort(x).split(' ')[0]), wi,
          el('span', { class: 'dt' }, tx != null ? getal(tx, 0) + '°' : '–'),
          el('span', { class: 'bb', 'aria-hidden': 'true' },
            sp ? el('span', { class: 'br', style: `bottom:${pc(sp[0])}%;height:${Math.max(4, pc(sp[1]) - pc(sp[0]))}%` }) : null,
            tx != null ? el('span', { class: 'bg', style: `bottom:${pc(tx)}%` }) : null),
          el('span', { class: 'dm' }, tn != null ? getal(tn, 0) + '°' : '–'),
          el('span', { class: 'rb', 'aria-hidden': 'true' }, nat(rr) ? el('span', { style: `height:${Math.min(100, rr / 6 * 100).toFixed(0)}%` }) : null),
          el('span', { class: 'rm' }, nat(rr) ? getal(rr) : ''),
          el('span', { class: 'rk' }, nat(rr) && ks != null ? ks + '%' : ''));
      }));
      main.append(el('section', { class: 'card', 'aria-label': 'Komende 10 dagen' },
        el('div', { style: 'padding:10px 12px 6px' }, el('h2', { class: 'h2' }, 'Komende 10 dagen')),
        strip, el('p', { class: 'meta', style: 'padding:0 12px 10px;margin:0' }, 'Balkje: spreiding van de modellen · staafje: regen in mm en kans')));
    }

    // per model
    const heeftDag = d <= v.morgen;  // dagbestand voor Vergelijk bestaat t/m morgen
    let getoond = st.alles ? rijen.filter(r => !r.ontbreekt) : rijen.filter(r => inst.modellen.includes(r.m));
    if (!st.alles && beste && !getoond.some(r => r.m === beste.m)) getoond = rijen.filter(r => r.m === beste.m).concat(getoond);
    if (!st.open) {
      main.append(el('section', { class: 'card' }, el('button', { type: 'button', class: 'rij rijknop', 'aria-expanded': 'false', onclick: () => { st.open = true; toon(); } },
        el('span', { class: 'naam' }, `Per model, ${(naam || fmtKort(d)).toLowerCase()}`), ico('chevron', 'sm'))), onzeBron, bronRegel());
      return;
    }
    const kaart = el('section', { class: 'card', 'aria-label': 'Modellen' },
      el('div', { style: 'display:flex;justify-content:space-between;padding:10px 12px' },
        el('h2', { class: 'h2' }, 'Wat zeggen de modellen?'), el('span', { class: 'meta' }, (naam || fmtKort(d)) + ' · max · min')));
    for (const r of getoond) {
      const nb = r.tmax == null;
      kaart.append(el(heeftDag ? 'a' : 'div', { class: 'rij', href: heeftDag ? '#vergelijk/' + d : null, style: nb ? 'color:var(--ink-muted)' : null },
        el('span', { class: 'streep', style: 'background:' + kleur(r.m), 'aria-hidden': 'true' }),
        el('span', { class: 'naam' }, r.m, beste && r.m === beste.m ? el('span', { class: c.weinig ? 'label' : 'label ok', style: 'margin-left:6px' }, 'betrouwbaarst') : null),
        nb ? el('span', { class: 'meta' }, r.ontbreekt ? 'niet binnen' : 'niet zo ver van tevoren')
          : [el('span', { class: 'num', style: 'font-weight:500' }, getal(r.tmax) + '°'), el('span', { class: 'num grijs', style: 'width:40px' }, getal(r.tmin) + '°')],
        heeftDag ? ico('chevron', 'sm') : el('span', { style: 'width:16px' })));
    }
    if (st.alles && g.tmax != null) kaart.append(el('div', { class: 'rij' },
      el('span', { class: 'streep', style: 'background:' + kleur('Gemiddelde') }), el('span', { class: 'naam' }, 'Gemiddelde'),
      el('span', { class: 'num', style: 'font-weight:500' }, getal(g.tmax) + '°'), el('span', { class: 'num grijs', style: 'width:40px' }, g.tmin != null ? getal(g.tmin) + '°' : 'n.b.'), el('span', { style: 'width:16px' })));
    const ontbreekt = rijen.filter(r => r.ontbreekt).map(r => kortNaam(r.m));
    if (st.alles && ontbreekt.length) kaart.append(el('p', { class: 'meta', style: 'padding:8px 12px' }, 'Nog niet binnen: ' + ontbreekt.join(', ')));
    kaart.append(el('div', { style: 'padding:0 12px;border-top:1px solid var(--line)' },
      el('button', { class: 'lnk', type: 'button', onclick: () => { st.alles = !st.alles; toon(); } },
        st.alles ? 'Alleen mijn modellen' : `Alle ${rijen.filter(r => !r.ontbreekt).length} modellen en het gemiddelde`),
      el('button', { class: 'lnk', type: 'button', style: 'margin-left:16px', onclick: () => { st.open = false; toon(); } }, 'Inklappen')));
    main.append(kaart);

    main.append(onzeBron, bronRegel());
  }

  // ---------- Vergelijk ----------
  const UURVAR = { t: ['Temperatuur', '°C', 'tmax'], p: ['Regen', 'mm', 'neerslag'], w: ['Wind', 'm/s', 'wind'], z: ['Zon', 'uur', 'zon'] };
  async function vergelijk(main, arg) {
    const st = staat.vergelijk;
    const dagen = S.dagen || [];
    if (!dagen.length) { main.append(leeg('Nog geen dagen', 'Zodra er metingen en voorspellingen zijn, kun je hier dagen vergelijken.')); return; }
    if (arg && dagen.includes(arg)) st.dag = arg;
    if (!st.dag || !dagen.includes(st.dag)) st.dag = dagen.includes(S.metingen_tot) ? S.metingen_tot : dagen[dagen.length - 1];
    if (!st.aan) st.aan = inst.modellen.slice(0, 4);
    const i = dagen.indexOf(st.dag);
    const ga = d => { location.hash = '#vergelijk/' + d; };
    const plek = el('div', { style: 'display:flex;flex-direction:column;gap:16px' }, skelet('kern'), skelet('lijn'));
    main.append(
      el('div', { class: 'card', style: 'display:flex;align-items:center' },
        el('button', { class: 'icoknop', style: 'margin:0', type: 'button', 'aria-label': 'Vorige dag', disabled: i <= 0, onclick: () => ga(dagen[i - 1]) }, ico('links')),
        el('div', { style: 'flex:1;text-align:center' }, el('p', { class: 'h2' }, fmtLang(st.dag)), el('p', { class: 'meta', id: 'dagstatus' }, ' ')),
        el('button', { class: 'icoknop', style: 'margin:0', type: 'button', 'aria-label': 'Volgende dag', disabled: i >= dagen.length - 1, onclick: () => ga(dagen[i + 1]) }, ico('chevron'))),
      el('div', { class: 'icoonrij', role: 'group', 'aria-label': 'Weervariabele' }, Object.entries(UURVAR).map(([k, [t]]) =>
        el('button', { type: 'button', 'aria-pressed': String(k === st.var), onclick: () => { st.var = k; toon(); } }, ico({ t: 'tmax', p: 'neerslag', w: 'wind', z: 'zon' }[k]), el('span', null, t.toLowerCase())))),
      el('p', { class: 'meta', style: 'margin:0 0 -4px 2px' }, 'Voorspeld … van tevoren'),
      seg([['1', '1 dg', '1 dag'], ['2', '2 dgn', '2 dagen'], ['5', '5 dgn', '5 dagen'], ['10', '10 dgn', '10 dagen']], st.h, w => { st.h = w; toon(); }, 'Voorspeld hoeveel dagen van tevoren'),
      plek);
    const d = await laadDag(st.dag);
    if (route().scherm !== 'vergelijk') return;
    plek.replaceChildren();
    if (!d) { plek.append(leeg('Geen gegevens voor deze dag', 'Probeer een andere dag.')); return; }
    const gm = d.gemeten;
    document.getElementById('dagstatus').replaceChildren(gm ? el('span', { class: 'label' + (gm.status === 'definitief' ? ' ok' : '') }, 'Meting ' + gm.status) : 'Meting nog niet binnen');
    const [vnaam, veh, dagvar] = UURVAR[st.var];
    const hTekst = `${st.h} ${st.h === '1' ? 'dg' : 'dgn'} voor ${new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(datum(st.dag)).replace('.', '')}`;
    const reeks = {};
    for (const [m, per] of Object.entries(d.modellen)) {
      const e = per[st.h];
      if (e && e.uur && e.uur[st.var]) reeks[m] = e.uur[st.var];
    }
    const gemUur = gm && gm.uur && gm.uur[st.var] ? gm.uur[st.var] : null;
    // fout per model op uurbasis (voor de keuze van het standaard uitgelichte model)
    const fouten = Object.entries(reeks).map(([m, r]) => {
      if (!gemUur) return { m, f: null };
      let s = 0, n = 0; r.forEach((x, j) => { if (x != null && gemUur[j] != null) { s += Math.abs(x - gemUur[j]); n++; } });
      return { m, f: n ? s / n : null };
    }).sort((a, b) => (a.f ?? 99) - (b.f ?? 99));
    // afwijking per model op de dagwaarde
    const dagAfw = Object.entries(d.modellen).map(([m, per]) => { const e = per[st.h]; return e && e[dagvar] != null && gm && gm[dagvar] != null ? { m, a: e[dagvar] - gm[dagvar] } : null; })
      .filter(Boolean).sort((a, b) => Math.abs(a.a) - Math.abs(b.a));
    // kern
    const kernLabel = { t: 'Gemeten max-temp', p: 'Gemeten regen', w: 'Gemeten wind, daggemiddelde', z: 'Gemeten zon' }[st.var];
    if (gm && gm[dagvar] != null) plek.append(kernZin(kernLabel, ['Het werd ', vet(waarde(dagvar, gm[dagvar])), '. ',
      ...(dagAfw.length ? [vet(kortNaam(dagAfw[0].m)), ` zat het dichtst bij: ${afwTekst(dagvar, dagAfw[0].a)}.`] : [`Geen voorspellingen ${hTekst}.`])],
      `${kernLabel} · KNMI Twente · ${hTekst}`));
    else plek.append(kern('Meting', 'Nog niet binnen', 'KNMI publiceert de meting meestal 2 dagen later. Tot dan zie je alleen de voorspellingen.'));
    plek.append(bronRegel());
    // uurgrafiek met nadruk
    // standaard uitgelicht: het model dat deze dag het dichtst bij zat; eigen keuze geldt tot dag, onderdeel of termijn wisselt
    const fSleutel = `${st.dag}|${st.var}|${st.h}`;
    if (st.fSleutel !== fSleutel) { st.fSleutel = fSleutel; st.focus = null; }
    if (!st.focus || !reeks[st.focus]) st.focus = [(dagAfw[0] || {}).m, fouten[0] && fouten[0].f != null ? fouten[0].m : null, ...Object.keys(reeks)].find(m => m && reeks[m]) || null;
    const lijnen = (st.vol ? st.aan.filter(m => reeks[m]) : Object.keys(reeks)).map(m => ({ m, r: reeks[m] }));
    if (gemUur) lijnen.push({ m: 'Gemeten', r: gemUur });
    const kaart = el('section', { class: 'card pad', 'aria-label': 'Uurverloop' },
      el('h2', { class: 'h2' }, st.vol ? 'Zelf vergelijken' : st.focus ? `${kortNaam(st.focus)}${gemUur ? ' tegen de meting' : ''}` : 'Uurverloop'),
      el('p', { class: 'meta' }, `${vnaam} in ${veh} per uur · 00–24 UTC · ${hTekst}${st.vol ? '' : ' · grijs: de andere modellen'}`));
    if (!lijnen.length) kaart.append(leeg('Geen uurwaarden', `Er zijn geen uurwaarden ${hTekst}. Kies een andere afstand.`));
    else kaart.append(lijnGrafiek(lijnen, st.var === 'z' ? 2 : 1, `${vnaam} per uur op ${fmtLang(st.dag)}`, st.vol ? null : st.focus, st.vol));
    const modelKeuze = Object.keys(reeks).map(m => [m, kortNaam(m)]);
    kaart.append(el('div', { class: 'bedien' },
      st.vol || !modelKeuze.length ? el('span', { style: 'flex:1' }) : kiezer('Uitgelicht model', modelKeuze, st.focus, w => { st.focus = w; toon(); }),
      el('button', { class: 'chip', type: 'button', 'aria-pressed': String(!!st.vol), onclick: () => { st.vol = !st.vol; toon(); } }, 'Zelf vergelijken')));
    if (st.vol) kaart.append(el('div', { class: 'chips', style: 'margin-top:8px' }, Object.keys(reeks).map(m => {
      const isAan = st.aan.includes(m);
      return el('button', { class: 'chip', type: 'button', 'aria-pressed': String(isAan), onclick: () => {
        if (isAan) st.aan = st.aan.filter(x => x !== m); else if (st.aan.length < 4) st.aan = st.aan.concat(m); toon(); } },
        el('span', { class: 'streep', style: 'height:12px;background:' + (isAan ? 'var(--surface)' : kleur(m)) }), kortNaam(m));
    })), el('p', { class: 'meta', style: 'margin-top:4px' }, 'Tik een model aan of uit · max. 4 lijnen in eigen kleur'));
    plek.append(kaart);
    // afwijking per model (dagwaarde, neutraal)
    if (dagAfw.length) {
      const k = el('section', { class: 'card', 'aria-label': 'Afwijking per model' },
        el('div', { style: 'padding:10px 12px' }, el('h2', { class: 'h2' }, 'Afwijking per model'), el('p', { class: 'meta' }, `${vnaam} · dagwaarde · voorspeld min gemeten · ${hTekst}`)));
      const max = Math.max(...dagAfw.map(x => Math.abs(x.a)), 0.1);
      dagAfw.forEach(x => k.append(afwRij(kortNaam(x.m), x.a, afwTekst(dagvar, x.a), max)));
      plek.append(k);
    }
    // alle cijfers (naslag)
    const kol = st.vol ? lijnen : lijnen.filter(l => l.m === st.focus || l.m === 'Gemeten');
    const rijen = Object.entries(d.modellen).filter(([, per]) => per[st.h]);
    const vars = ['tmax', 'tmin', 'neerslag', 'wind', 'zon'];
    if (kol.length || rijen.length || gm) plek.append(el('details', { class: 'card kaart' }, el('summary', null, el('span', null, 'Alle cijfers van deze dag'), ico('neer', 'sm')),
      kol.length ? el('div', { style: 'overflow-x:auto' }, el('p', { class: 'meta', style: 'padding:0 12px 6px' }, `${vnaam} per 3 uur`), el('table', null,
        el('thead', null, el('tr', null, el('th', null, 'Tijd'), kol.map(l => el('th', { class: 'num' }, l.m === 'Gemeten' ? 'Gemeten' : kortNaam(l.m))))),
        el('tbody', null, [2, 5, 8, 11, 14, 17, 20, 23].map(j => el('tr', null, el('td', null, String(j + 1).padStart(2, '0') + ':00'),
          kol.map(l => el('td', { class: 'num', style: l.m === 'Gemeten' ? 'font-weight:500' : null }, getal(l.r[j], st.var === 'z' ? 2 : 1))))))) ) : null,
      el('div', { style: 'overflow-x:auto;margin-top:12px' }, el('p', { class: 'meta', style: 'padding:0 12px 6px' }, `Dagwaarden · ${hTekst} · archief = achteraf opgehaald, zoals het model het toen voorspelde`),
        el('table', null, el('thead', null, el('tr', null, el('th', null, 'Model'), vars.map(v => el('th', { class: 'num' }, VAR[v].kort)))),
          el('tbody', null,
            gm ? el('tr', null, el('td', { style: 'font-weight:500' }, 'Gemeten'), vars.map(v => el('td', { class: 'num', style: 'font-weight:500' }, v === 'wind' ? windWaarde(gm[v]) : getal(gm[v])))) : null,
            rijen.map(([m, per]) => el('tr', null, el('td', null, kortNaam(m), per[st.h].herkomst === 'archief' ? el('span', { class: 'meta' }, ' · archief') : null),
              vars.map(v => el('td', { class: 'num' }, v === 'wind' ? windWaarde(per[st.h][v]) : getal(per[st.h][v]))))))))));
  }

  function lijnGrafiek(lijnen, dec, label, focus, vol) {
    const plek = m => m === 'Gemeten' ? 3 : m === focus ? 2 : m === 'Gemiddelde' ? 1 : 0;
    if (!vol) lijnen = [...lijnen].sort((a, b) => plek(a.m) - plek(b.m));
    const W = 340, H = 180, L = 8, R = 70, T = 10, B = 22;
    const alle = lijnen.flatMap(l => l.r).filter(x => x != null);
    let lo = Math.min(...alle), hi = Math.max(...alle);
    if (hi - lo < 1) { hi += 0.5; lo -= 0.5; }
    const x = j => L + (j + 0.5) / 24 * (W - L - R), y = v => T + (hi - v) / (hi - lo) * (H - T - B);
    const g = svg('svg', { class: 'grafiek', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': label + '. ' + lijnen.map(l => `${l.m}: hoogste ${getal(Math.max(...l.r.filter(v => v != null)), dec)}`).join('; ') });
    g.append(svg('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, stroke: 'var(--ink)', 'stroke-width': 2 }));
    [0, 6, 12, 18, 24].forEach(u => g.append(svg('text', { x: L + u / 24 * (W - L - R), y: H - 6, class: 'as', 'text-anchor': u === 0 ? 'start' : u === 24 ? 'end' : 'middle' }, String(u).padStart(2, '0') + ':00')));
    const eind = [];
    for (const l of lijnen) {
      let d = '', pen = false;
      l.r.forEach((v, j) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + x(j).toFixed(1) + ' ' + y(v).toFixed(1); pen = true; });
      const stijl = l.m === 'Gemeten' ? '6 4' : l.m === 'Gemiddelde' ? '2 4' : null;
      const sterk = vol || l.m === focus || l.m === 'Gemeten';
      g.append(svg('path', { d, fill: 'none', stroke: lijnKleur(l.m, focus, vol), 'stroke-width': l.m === 'Gemeten' || (sterk && !vol) ? 2.5 : sterk ? 2 : 1.25, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': stijl }));
      const lv = [...l.r].reverse().find(v => v != null);
      if (lv != null && (sterk || l.m === 'Gemiddelde')) eind.push({ m: l.m, y: y(lv), v: lv });
    }
    eind.sort((a, b) => a.y - b.y);
    for (let k = 1; k < eind.length; k++) if (eind[k].y - eind[k - 1].y < 13) eind[k].y = eind[k - 1].y + 13;
    for (const e of eind) g.append(svg('text', { x: W - R + 6, y: e.y + 4, class: 'waarde', style: 'fill:' + labelKleur(e.m) },
      (e.m === 'Gemeten' ? 'Gemeten' : kortNaam(e.m)) + ' ' + getal(e.v, dec)));
    return g;
  }

  // ---------- Ranglijst ----------
  function ranglijst(main) {
    const st = staat.ranglijst;
    st.p = st.p || inst.periode; st.h = st.h || inst.dag;
    if (st.p !== '365') st.s = 'alle';
    const c = st.s !== 'alle' ? ((S.seizoen_365d[st.s] || {})[st.h] || {})[st.v] : cel(st.p, st.f, st.h, st.v);
    const filterTekst = st.s !== 'alle' ? SEIZOEN[st.s].toLowerCase() : st.f !== 'alle' ? FILTER[st.f].toLowerCase() : null;
    if (st.s !== 'alle' && st.f !== 'alle') st.f = 'alle';
    const puls = staat.puls === 'ranglijst'; staat.puls = null;
    main.append(
      seg([['30', '30 dagen'], ['90', '90 dagen'], ['365', '365 dagen']], st.p, w => { if (w !== st.p) staat.puls = 'ranglijst'; st.p = w; toon(); }, 'Periode'),
      varRij(st.v, w => { st.v = w; toon(); }),
      el('div', { class: 'kiezers' },
        kiezer('Voorspeld van tevoren', Array.from({ length: 10 }, (_, k) => [String(k + 1), `${k + 1} ${k ? 'dgn' : 'dg'}`]), st.h, w => { st.h = w; toon(); }),
        kiezer('Weertype', Object.entries(FILTER), st.f, w => { st.f = w; st.s = 'alle'; toon(); }),
        st.p === '365' ? kiezer('Seizoen', Object.entries(SEIZOEN), st.s, w => { st.s = w; st.f = 'alle'; toon(); }) : null));
    if (!c || !c.dagen) {
      const actie = st.p !== '365' ? ['Kies 365 dagen', () => { st.p = '365'; staat.puls = 'ranglijst'; toon(); }] : st.f !== 'alle' || st.s !== 'alle' ? ['Toon alle dagen', () => { st.f = 'alle'; st.s = 'alle'; toon(); }] : null;
      main.append(el('section', { class: 'card' }, leeg('Nog geen gemeenschappelijke dagen', 'Met deze keuze had niet elk model genoeg voorspellingen. Het archief wordt elk uur verder aangevuld, dus dit groeit vanzelf.', actie)));
    } else {
      const hoofd = st.v === 'neerslag' ? 'goed' : 'mae';
      const fmt = r => hoofd === 'goed' ? `${getal(r.goed, 0)}% nat/droog goed` : `${waarde(st.v, r.mae, true)} ernaast`;
      const best = modellenZonderGem(c)[0];
      const hT = `${st.h} ${+st.h === 1 ? 'dag' : 'dagen'} van tevoren`;
      main.append(kernZin('Betrouwbaarst nu', best ? [vet(best.m), ` is het betrouwbaarst voor ${VAR[st.v].naam.toLowerCase()} ${hT}: ${hoofd === 'goed' ? fmt(best) : 'gemiddeld ' + fmt(best)}.`] : 'Nog geen betrouwbaarste model.',
        `Laatste ${st.p} dagen · ${c.dagen} vergelijkingsdagen${filterTekst ? ' · ' + filterTekst : ''}`, { puls, label: c.weinig ? 'voorlopig' : null }), bronRegel());
      const kaart = el('section', { class: 'card pad', 'aria-label': 'Ranglijst', style: 'display:flex;flex-direction:column;gap:8px' },
        el('div', null, el('h2', { class: 'h2' }, hoofd === 'goed' ? 'Nat of droog goed voorspeld' : 'Gemiddeld ernaast'),
          el('p', { class: 'meta' }, `${hoofd === 'goed' ? 'langer is beter' : 'korter is beter'} · tik een model voor details`)),
        stavenLijst(c, st, best ? best.m : null));
      if (st.alles) kaart.append(rangTabel(c, st, hoofd));
      kaart.append(el('button', { class: 'lnk', type: 'button', onclick: () => { st.alles = !st.alles; toon(); } }, st.alles ? 'Minder cijfers' : 'Alle cijfers ›'));
      main.append(kaart);
    }
    // beste per weervariabele (achter een rij)
    if (!st.pv) { main.append(el('section', { class: 'card' }, el('button', { type: 'button', class: 'rij rijknop', 'aria-expanded': 'false', onclick: () => { st.pv = true; toon(); } }, el('span', { class: 'naam' }, 'Betrouwbaarst per weervariabele'), ico('neer', 'sm'))), uitleg()); return; }
    const kaart2 = el('section', { class: 'card', 'aria-label': 'Beste per weervariabele' },
      el('div', { style: 'padding:10px 12px' }, el('h2', { class: 'h2' }, 'Betrouwbaarst per weervariabele'), el('p', { class: 'meta' }, `${dgnK(st.h)} van tevoren · laatste ${st.p} dagen${st.f !== 'alle' ? ' · ' + FILTER[st.f].toLowerCase() : ''}`)));
    const besten = [];
    for (const v of Object.keys(VAR)) {
      const cv = cel(st.p, st.f, st.h, v);
      const b = modellenZonderGem(cv)[0];
      if (b) besten.push([v, b.m]);
      kaart2.append(el('div', { class: 'rij', style: cv && cv.weinig ? 'color:var(--ink-muted)' : null },
        el('span', { class: 'naam' }, el('span', { style: 'font-weight:500' }, VAR[v].naam), b ? ' · ' + b.m : ''),
        el('span', { class: 'num' }, !b ? 'n.b.' : v === 'neerslag' ? `${getal(b.goed, 0)}% goed` : `${waarde(v, b.mae, true)}`)));
    }
    if (besten.length) {
      const tel = {}; besten.forEach(([, m]) => { tel[m] = (tel[m] || 0) + 1; });
      const [koploper] = Object.entries(tel).sort((a, b) => b[1] - a[1])[0];
      const rest = besten.filter(([, m]) => m !== koploper).map(([v, m]) => `${VAR[v].naam.toLowerCase()} ${m}`);
      kaart2.append(el('p', { style: 'margin:0;padding:10px 12px;border-top:1px solid var(--line)' },
        `${koploper} is het vaakst het betrouwbaarst, ${dgnL(st.h)} van tevoren.` + (rest.length ? ` Uitzonderingen: ${rest.join(', ')}.` : '')));
    }
    main.append(kaart2, uitleg());
  }
  function uitleg() {
    return el('details', { class: 'card pad uitleg' }, el('summary', null, 'Hoe worden scores berekend?'),
      el('p', null, 'Elke dag vergelijken we de voorspelling van de 00 UTC-modelrun met de meting van KNMI-station Twente (dag = 00–24 UTC). "3 dgn van tevoren" is de run van 3 dagen vóór de dag zelf.'),
      el('p', null, 'Ernaast: gemiddeld verschil tussen voorspelling en meting. Binnen marge: deel van de dagen dat het verschil klein was (temperatuur ±1 °C, wind ±1,5 m/s, stoten ±3 m/s, zon ±1 uur). Regen: deel van de dagen dat nat (≥ 1 mm) of droog goed voorspeld was.'),
      el('p', null, 'Eerlijk vergelijken: alleen dagen waarop alle deelnemende modellen een voorspelling hadden. Een model met minder dan 80% van de dagen doet niet mee en staat als n.b. onderaan, met de reden. Onder 20 dagen staat er "nog weinig data".'),
      el('p', null, 'Er is geen totaalscore: elk weertype heeft zijn eigen maat. Voorspellingen die achteraf uit het archief zijn gehaald, zijn precies wat het model toen voorspelde; ze zijn gemarkeerd als archief.'));
  }

  function stavenLijst(c, st, focus) {
    const goed = st.v === 'neerslag', w = r => goed ? r.goed : r.mae;
    const max = Math.max(...c.rij.map(w).filter(x => x != null), goed ? 100 : 0.1);
    const oud = st.breed || {}, nieuw = {};
    const lijst = el('div', { class: 'staven', role: 'list' });
    const naarModel = (e, m) => { lijst.querySelectorAll('.staafrij').forEach(a => { a.style.viewTransitionName = ''; }); e.currentTarget.style.viewTransitionName = 'modelvak'; st.laatst = m; };
    for (const r of c.rij) {
      const pct = Math.max(2, (w(r) || 0) / max * 100); nieuw[r.m] = pct;
      const gem = r.m === 'Gemiddelde';
      const staaf = el('span', { class: 'staaf' + (gem ? ' gem' : ''), style: `width:${oud[r.m] != null ? oud[r.m] : pct}%;background:${gem ? 'none' : r.m === focus ? kleur(r.m) : 'var(--stone)'}` });
      staaf.dataset.doel = pct;
      lijst.append(el('a', { class: 'staafrij', role: 'listitem', href: '#model/' + encodeURIComponent(r.m), style: st.laatst === r.m ? 'view-transition-name:modelvak' : null, onclick: e => naarModel(e, r.m) },
        el('span', { class: 'snaam' + (r.m === focus ? ' sterk' : '') }, gem ? 'Gemiddelde' : kortNaam(r.m)),
        el('span', { class: 'sbaan' }, staaf),
        el('span', { class: 'num swaarde' }, goed ? getal(r.goed, 0) + '%' : waarde(st.v, r.mae, true))));
    }
    for (const r of c.nb) lijst.append(el('a', { class: 'staafrij nbrij', role: 'listitem', href: '#model/' + encodeURIComponent(r.m), style: st.laatst === r.m ? 'view-transition-name:modelvak' : null, onclick: e => naarModel(e, r.m) },
      el('span', { class: 'snaam' }, kortNaam(r.m)),
      el('span', { class: 'sbaan nb' }, 'n.b. · ' + NB_REDEN[r.reden] + (r.heeft != null ? ` (${r.heeft} van ${r.van} dagen)` : ''))));
    st.breed = nieuw;
    requestAnimationFrame(() => requestAnimationFrame(() => lijst.querySelectorAll('.staaf').forEach(s => { s.style.width = s.dataset.doel + '%'; })));
    return lijst;
  }
  function rangTabel(c, st, hoofd) {
    const isWind = st.v === 'wind' || st.v === 'stoten';
    return el('div', { style: 'overflow-x:auto;margin:0 -12px' }, el('table', null,
      el('thead', null, el('tr', null, el('th', null, '#'), el('th', null, 'Model'), el('th', { class: 'num' }, hoofd === 'goed' ? 'nat/droog goed' : 'ernaast'),
        el('th', { class: 'num' }, hoofd === 'goed' ? 'mm ernaast' : 'binnen marge'), el('th', { class: 'num' }, 'richting'))),
      el('tbody', { style: c.weinig ? 'color:var(--ink-muted)' : null },
        c.rij.map(r => el('tr', null, el('td', null, String(r.plek)), el('td', null, el('span', { class: 'streep', style: 'height:12px;margin-right:6px;background:' + kleur(r.m) }), r.m),
          el('td', { class: 'num' }, hoofd === 'goed' ? getal(r.goed, 0) + '%' : (isWind ? windWaarde(r.mae, true) : getal(r.mae))),
          el('td', { class: 'num' }, hoofd === 'goed' ? getal(r.mae) : getal(r.binnen, 0) + '%'),
          el('td', { class: 'num' }, teken(r.bias)))),
        c.nb.map(r => el('tr', { class: 'nb' }, el('td', null, '–'), el('td', null, r.m), el('td', { class: 'num' }, 'n.b.'),
          el('td', { colspan: 2, style: 'font-size:12px' }, NB_REDEN[r.reden] + (r.heeft != null ? ` (${r.heeft} van ${r.van} dagen)` : '')))))),
      el('p', { class: 'meta', style: 'padding:8px 12px 0' }, 'Richting: gemiddeld voorspeld min gemeten (+ = te hoog). Gemiddelde = gemiddelde van de modellen in deze vergelijking.'));
  }

  // ---------- Modeldetail (groeit uit de ranglijstregel) ----------
  function model(main, arg) {
    const m = decodeURIComponent(arg || '');
    if (!S.modellen.includes(m)) { main.append(leeg('Model niet gevonden', 'Kies een model in de ranglijst.', ['Naar de ranglijst', () => { location.hash = '#ranglijst'; }])); return; }
    const st = staat.ranglijst; st.p = st.p || inst.periode; st.h = st.h || inst.dag;
    const v = st.v, goed = v === 'neerslag';
    main.append(varRij(v, w => { st.v = w; toon(); }));
    const c = cel(st.p, 'alle', st.h, v);
    const r = c && c.rij ? c.rij.find(x => x.m === m) : null, nb = c && c.nb ? c.nb.find(x => x.m === m) : null;
    const deel = modellenZonderGem(c), plek = deel.findIndex(x => x.m === m) + 1;
    const geen = ((S.geen_waarde || {})[m] || []).includes(v), bereik = (S.bereik || {})[m] || 10;
    const label = `${VAR[v].naam} · ${dgnK(st.h)} van tevoren · laatste ${st.p} dagen`;
    const fmt = x => goed ? `${getal(x.goed, 0)}% nat/droog goed · ${waarde('neerslag', x.mae, true)} ernaast` : `${waarde(v, x.mae, true)} ernaast · ${getal(x.binnen, 0)}% binnen ${VAR[v].marge}`;
    if (m === 'Gemiddelde') main.append(kern(label, r ? fmt(r).split(' · ')[0] : 'n.b.', c && c.samenstelling ? `Gemiddelde van ${c.samenstelling.length} modellen: ${c.samenstelling.map(kortNaam).join(', ')}` : 'Nog geen modellen in deze vergelijking', { naam: 'modelvak' }));
    else if (r) main.append(kern(label, `Plek ${plek} van ${deel.length}`, fmt(r), { naam: 'modelvak', label: c.weinig ? 'voorlopig' : null }));
    else main.append(kern(label, 'n.b.', geen ? `${kortNaam(m)} geeft geen ${VAR[v].naam.toLowerCase()}.` : st.h > bereik ? `${kortNaam(m)} voorspelt tot ${dgnL(bereik)} van tevoren.` : nb ? `${NB_REDEN[nb.reden]}${nb.heeft != null ? ` (${nb.heeft} van ${nb.van} dagen)` : ''}. Het archief wordt nog aangevuld.` : 'Nog geen vergelijkingsdagen.', { naam: 'modelvak' }));
    const hk = (S.herkomst_runs_365d || {})[m];
    main.append(el('p', { class: 'meta' }, [c && c.dagen ? `${c.dagen} vergelijkingsdagen` : null, m !== 'Gemiddelde' ? `voorspelt tot dag ${bereik}` : null, hk ? `${hk.live} live en ${hk.archief} achteraf opgehaalde runs (365 dagen)` : null].filter(Boolean).join(' · ')), bronRegel());
    // fout per dag vooruit voor dit model
    const kaart = el('section', { class: 'card pad', 'aria-label': 'Fout per aantal dagen van tevoren', style: 'display:flex;flex-direction:column;gap:8px' });
    const data = afstandData(st.p, v), mijn = data[m];
    if (geen || !mijn || !mijn.some(x => x != null)) kaart.append(leeg('Nog geen scores per afstand', geen ? `${kortNaam(m)} geeft geen ${VAR[v].naam.toLowerCase()}.` : `Voor ${kortNaam(m)} zijn er in de laatste ${st.p} dagen nog te weinig gemeenschappelijke dagen.`));
    else {
      const t = binnenTot(mijn, v);
      kaart.append(el('h2', { class: 'h2' }, t ? `Binnen ${grensTekst(v)} tot dag ${t}` : `Ook op dag 1 al buiten ${grensTekst(v)}`),
        el('p', { class: 'meta' }, `${goed ? '% nat/droog goed per aantal dagen van tevoren, hoger is beter' : `gemiddeld ernaast in ${VAR[v].eh} per aantal dagen van tevoren`} · stippel = gemiddelde van de modellen · grijs = de andere modellen`),
        afstandGrafiek(data, v, m === 'Gemiddelde' ? null : m, false, { koper: false }),
        bereik === 1 ? el('p', { class: 'meta' }, `${kortNaam(m)} voorspelt alleen 1 dag van tevoren, daarom een stip en geen lijn.`) : '',
        el('a', { class: 'lnk', href: '#historie', onclick: () => { Object.assign(staat.historie, { v, p: st.p, af: m === 'Gemiddelde' ? null : m, vol: false }); } }, 'Alle modellen in Historie ›'));
    }
    main.append(kaart);
    // vaste afwijking per weervariabele (dag 1)
    const af = Object.keys(VAR).map(w => { const c1 = cel(st.p, 'alle', '1', w), x = c1 && c1.rij ? c1.rij.find(y => y.m === m) : null; return x && x.bias != null ? { w, b: x.bias, weinig: c1.weinig } : null; }).filter(Boolean);
    const ka = el('section', { class: 'card', 'aria-label': 'Vaste afwijking' },
      el('div', { style: 'padding:10px 12px' }, el('h2', { class: 'h2' }, 'Vaste afwijking'), el('p', { class: 'meta' }, `Gemiddeld voorspeld min gemeten · 1 dag van tevoren · laatste ${st.p} dagen`)));
    if (!af.length) ka.append(el('p', { class: 'meta', style: 'padding:0 12px 12px' }, 'Nog geen vergelijkingsdagen voor dit model.'));
    for (const a of af) ka.append(afwRij(`${VAR[a.w].naam}: ${Math.abs(a.b) / MARGE[a.w] < 0.2 ? 'bijna zuiver' : VAR[a.w].te[a.b > 0 ? 1 : 0]}${a.weinig ? ' (voorlopig)' : ''}`, a.b / MARGE[a.w], afwTekst(a.w, a.b), 1.5, a.weinig));
    main.append(ka);
  }

  // ---------- Historie ----------
  const maandag = s => plusDag(s, -((datum(s).getUTCDay() + 6) % 7));
  const SUBH = { trend: 'Trend per week', geschiedenis: 'Voorspelgeschiedenis', afwijkingen: 'Vaste afwijkingen', weertype: 'Per weertype' };
  function historieRijen() {
    const kaart = el('section', { class: 'card', 'aria-label': 'Meer in Historie' },
      Object.entries(SUBH).map(([id, t]) => el('a', { class: 'rij', href: '#historie/' + id }, el('span', { class: 'naam' }, t), ico('chevron', 'sm'))));
    const lc = S.vandaag && S.vandaag.laatste_controle;
    if (lc && lc.gemeten && lc.gemeten.tmax != null) {
      const f = lc.modellen.filter(r => r.tmax != null).map(r => ({ m: r.m, f: Math.abs(r.tmax - lc.gemeten.tmax) })).sort((a, b) => a.f - b.f)[0];
      kaart.append(el('a', { class: 'rij', href: '#vergelijk/' + lc.datum },
        el('span', { class: 'naam' }, `Laatste controle ${fmtKort(lc.datum)}`, el('span', { class: 'meta', style: 'display:block' }, f ? `${kortNaam(f.m)} zat het dichtst bij: ${getal(f.f)} °C ernaast bij max ${getal(lc.gemeten.tmax)} °C` : 'Geen voorspellingen voor deze dag')),
        ico('chevron', 'sm')));
    }
    return kaart;
  }
  function historie(main, arg) {
    const sub = SUBH[arg] ? arg : null;
    const st = staat.historie;
    st.p = st.p || inst.periode;
    const puls = staat.puls === 'historie'; staat.puls = null;
    if (!sub || sub === 'trend' || sub === 'afwijkingen') main.append(seg([['30', '30 dagen'], ['90', '90 dagen'], ['365', '365 dagen']], st.p, w => { if (w !== st.p) staat.puls = 'historie'; st.p = w; toon(); }, 'Periode'));
    main.append(varRij(st.v, w => { st.v = w; st.gm = null; st.menu = false; toon(); }));
    if (!sub) { main.append(afstandKaart(st, puls), historieRijen(), bronRegel()); return; }
    if (sub === 'trend') {
    // trend per week, op een doorlopende weekas (gaten blijven zichtbaar)
    const t = (S.trend_dag1_365d || {})[st.v];
    const kaartT = el('section', { class: 'card pad', 'aria-label': 'Trend' });
    if (!t || !t.weken.length) kaartT.append(leeg('Nog geen trend', 'Er zijn nog te weinig gemeenschappelijke dagen.'));
    else {
      const eind = maandag(S.metingen_tot), begin = maandag(plusDag(S.metingen_tot, -(+st.p - 1)));
      const weken = []; for (let w = begin; w <= eind; w = plusDag(w, 7)) weken.push(w);
      const idx = Object.fromEntries(t.weken.map((w, j) => [w, j]));
      const modellen = inst.modellen.filter(m => t.mae[m]).slice(0, 4);
      const lijnen = modellen.map(m => ({ m, r: weken.map(w => idx[w] == null ? null : t.mae[m][idx[w]]) }));
      const gem = l => { const a = l.r.filter(x => x != null); return a.length ? a.reduce((s, x) => s + x, 0) / a.length : null; };
      const rang = lijnen.map(l => ({ m: l.m, g: gem(l) })).filter(x => x.g != null).sort((a, b) => a.g - b.g);
      kaartT.append(el('h2', { class: 'h2' }, rang.length > 1 ? `Van jouw modellen zat ${kortNaam(rang[0].m)} het dichtst bij, ${kortNaam(rang[rang.length - 1].m)} het verst ernaast` : 'Fout per week'));
      kaartT.append(el('p', { class: 'meta' }, `${VAR[st.v].naam} · gemiddeld ${VAR[st.v].eh} ernaast · 1 dag van tevoren · laatste ${st.p} dagen`));
      if (lijnen.some(l => l.r.some(x => x != null))) kaartT.append(weekGrafiek(lijnen, weken, VAR[st.v].eh));
      else kaartT.append(leeg('Te weinig weken', 'Per week zijn minstens 3 gemeenschappelijke dagen nodig.'));
      kaartT.append(el('p', { class: 'meta' }, 'Lijnen: je modellen uit Instellingen (max. 4) · onderbroken lijn = week zonder genoeg metingen.'));
    }
    main.append(kaartT);
    return;
    }
    if (sub === 'geschiedenis') { main.append(voorspelGeschiedenis()); return; }
    if (sub === 'afwijkingen') {
    // vaste afwijkingen
    const af = [];
    for (const v of Object.keys(VAR)) {
      const c = cel(st.p, 'alle', '1', v);
      if (!c || c.weinig) continue;
      for (const r of c.rij) if (r.m !== 'Gemiddelde' && r.bias != null) af.push({ m: r.m, v, b: r.bias, w: Math.abs(r.bias) / MARGE[v], extra: '' });
    }
    for (const [f, v] of [['vorst', 'tmin'], ['zomers', 'tmax'], ['harde_wind', 'wind']]) {
      const c = cel(st.p, f, '1', v);
      if (!c || c.weinig) continue;
      for (const r of c.rij) if (r.m !== 'Gemiddelde' && r.bias != null) af.push({ m: r.m, v, b: r.bias, w: Math.abs(r.bias) / MARGE[v] * 0.9, extra: ' bij ' + FILTER[f].toLowerCase() });
    }
    af.sort((a, b) => b.w - a.w);
    const perVar = {}; const top = af.filter(a => (perVar[a.v] = (perVar[a.v] || 0) + 1) <= 2).slice(0, 5);
    if (!top.length) main.append(el('p', { class: 'meta', style: 'padding:0 4px' }, `Vaste afwijkingen: nog te weinig data in de laatste ${st.p} dagen (minder dan ${S.min_dagen || 20} vergelijkingsdagen).`));
    else {
      const kaartA = el('section', { class: 'card', 'aria-label': 'Vaste afwijkingen' },
        el('div', { style: 'padding:10px 12px' }, el('h2', { class: 'h2' }, 'Vaste afwijkingen'), el('p', { class: 'meta' }, `Gemiddeld voorspeld min gemeten · 1 dag van tevoren · laatste ${st.p} dagen`)));
      const maxB = Math.max(...top.map(a => Math.abs(a.b) / MARGE[a.v]), 1);
      for (const a of top) {
        const breed = Math.abs(a.b) / MARGE[a.v] / maxB * 45;
        kaartA.append(el('div', { class: 'rij', style: 'flex-wrap:wrap;padding-top:6px;padding-bottom:6px' },
          el('span', { class: 'naam' }, `${kortNaam(a.m)} · ${VAR[a.v].naam.toLowerCase()}${a.extra}: ${a.w < 0.2 ? 'bijna zuiver' : VAR[a.v].te[a.b > 0 ? 1 : 0]}`),
          el('span', { class: 'num', style: 'font-weight:500' }, teken(a.b) + ' ' + VAR[a.v].eh),
          el('div', { style: 'flex-basis:100%;height:8px;position:relative;margin-top:4px', 'aria-hidden': 'true' },
            el('div', { style: 'position:absolute;left:50%;top:0;bottom:0;width:1px;background:var(--ink)' }),
            el('div', { style: `position:absolute;top:1px;height:6px;background:var(--stone-deep);${a.b >= 0 ? 'left:50%' : 'right:50%'};width:${breed}%` }))));
      }
      main.append(kaartA);
    }
    return;
    }
    // per weertype: altijd 365 dagen (extreem weer is zeldzaam), tik voor beste model per afstand
    const metData = [], zonder = [];
    for (const [f, naam] of Object.entries(FILTER)) {
      const c = cel('365', f, '1', st.v);
      if (!c || !c.dagen) { zonder.push(naam.toLowerCase()); continue; }
      const b = modellenZonderGem(c)[0];
      const perH = Array.from({ length: 10 }, (_, k) => { const ch = cel('365', f, String(k + 1), st.v); const bh = modellenZonderGem(ch)[0]; return bh && !ch.weinig ? { h: k + 1, m: bh.m, w: st.v === 'neerslag' ? bh.goed : bh.mae } : null; }).filter(Boolean);
      metData.push(el('details', { class: 'kaart', style: 'border-top:1px solid var(--line)' },
        el('summary', { style: c.weinig ? 'color:var(--ink-muted)' : 'color:var(--ink)' },
          el('span', { style: 'flex:1' }, el('span', { style: 'font-weight:500' }, naam), b ? ' · ' + b.m : ''),
          el('span', { class: 'num meta' }, c.weinig ? `${c.dagen} d, te weinig` : `${c.dagen} dagen`), ico('neer', 'sm')),
        el('div', { style: 'padding:0 12px 10px' }, perH.length
          ? el('table', null, el('tbody', null, perH.map(x => el('tr', null, el('td', { class: 'meta' }, `${dgnL(x.h)} van tevoren`), el('td', null, el('span', { class: 'streep', style: 'background:' + kleur(x.m) + ';margin-right:6px;vertical-align:middle' }), x.m),
              el('td', { class: 'num' }, st.v === 'neerslag' ? getal(x.w, 0) + '% goed' : getal(x.w) + ' ' + VAR[st.v].eh)))))
          : el('p', { class: 'meta' }, `Nog geen afstand met ${S.min_dagen || 20} of meer dagen van dit weertype.`))));
    }
    main.append(el('section', { class: 'card', 'aria-label': 'Per weertype' },
      el('div', { style: 'padding:10px 12px' }, el('h2', { class: 'h2' }, 'Betrouwbaarst per weertype'),
        el('p', { class: 'meta' }, `${VAR[st.v].naam} · laatste 365 dagen · telt vanaf ${S.min_dagen || 20} dagen · tik voor dag 1–10`)),
      metData,
      zonder.length ? el('p', { class: 'meta', style: 'padding:10px 12px;border-top:1px solid var(--line)' }, 'Nog geen dagen met: ' + zonder.join(', ') + '.') : null));
  }

  function heatmap(st) {
    const waarden = [];
    const rasters = S.modellen.map(m => Array.from({ length: 10 }, (_, k) => {
      const c = cel(st.p, 'alle', String(k + 1), st.v);
      const r = c && c.rij ? c.rij.find(x => x.m === m) : null;
      const w = r ? (st.v === 'neerslag' ? 100 - r.goed : r.mae) : null;
      if (w != null) waarden.push(w);
      return { w };
    }));
    waarden.sort((a, b) => a - b);
    const klasse = w => { const q = waarden.filter(x => x <= w).length / waarden.length; return Math.min(5, Math.max(1, Math.ceil(q * 5))); };
    const tab = el('table', { style: 'table-layout:fixed;min-width:320px' },
      el('thead', null, el('tr', null, el('th', { style: 'width:84px' }, 'Dgn van tevoren'), Array.from({ length: 10 }, (_, k) => el('th', { class: 'num', style: 'text-align:center' }, String(k + 1))))),
      el('tbody', null, S.modellen.map((m, i) => el('tr', null, el('td', { style: 'font-size:12px;white-space:nowrap' }, kortNaam(m)),
        rasters[i].map(({ w }) => {
          if (w == null) return el('td', { class: 'nb', title: 'n.b.' }, el('span', { class: 'sr' }, 'n.b.'));
          const k = klasse(w);
          return el('td', { title: getal(w), style: `background:var(--heat-${k});color:${k >= 4 ? 'var(--surface)' : 'var(--ink)'};text-align:center;font-size:11px;padding:6px 0` }, getal(w, st.v === 'neerslag' ? 0 : 1));
        })))));
    return el('details', { class: 'kaart', open: !!st.openH, ontoggle: e => { st.openH = e.target.open; }, style: 'margin:0 -12px -12px;border-top:1px solid var(--line)' },
      el('summary', null, el('span', null, 'Alle modellen per dag'), ico('neer', 'sm')),
      el('div', { style: 'padding:0 12px 12px' }, el('p', { class: 'meta', style: 'margin-bottom:8px' }, `${st.v === 'neerslag' ? '% nat/droog fout' : 'donkerder = verder ernaast'} · gearceerd = geen gegevens`),
        el('div', { style: 'overflow-x:auto' }, tab)));
  }
  // voorspelafstand: hoe ver vooruit blijft een model binnen de grens? (bovenaan Historie)
  function afstandKaart(st, puls) {
    const data = afstandData(st.p, st.v), goed = st.v === 'neerslag';
    const c1 = cel(st.p, 'alle', '1', st.v), beste = (modellenZonderGem(c1)[0] || {}).m;
    if (!st.af || !data[st.af] || !data[st.af].some(x => x != null)) st.af = beste || null;
    const kaart = el('section', { class: 'kern' + (puls ? ' tik' : ''), 'aria-label': 'Fout per aantal dagen van tevoren', style: 'gap:8px' });
    if (!st.af) {
      kaart.append(leeg('Nog geen scores per afstand', `In de laatste ${st.p} dagen zijn er nog te weinig gemeenschappelijke dagen. Het archief wordt elk uur verder aangevuld.`,
        st.p !== '365' ? ['Kies 365 dagen', () => { st.p = '365'; staat.puls = 'historie'; toon(); }] : null));
      return kaart;
    }
    const t = binnenTot(data[st.af], st.v);
    const kies = m => { st.af = m; st.vol = false; toon(); };
    const modellen = S.modellen.filter(m => m !== 'Gemiddelde' && data[m].some(x => x != null)).map(m => [m, kortNaam(m)]);
    kaart.append(
      el('p', { class: 'kernzin' }, `${VAR[st.v].naam} van `, vet(kortNaam(st.af)), ' is ', vet(t ? (t === 1 ? 'alleen 1 dag van tevoren' : `tot ${t} dagen van tevoren`) : 'geen enkele dag'),
        ` ${goed ? 'boven 80% nat/droog goed' : 'binnen ' + grensTekst(st.v)}` + (t && t < 10 ? '; daarna loopt de fout op.' : '.'),
        c1 && c1.weinig ? el('span', { class: 'label', style: 'margin-left:6px' }, 'voorlopig') : null),
      afstandGrafiek(data, st.v, st.vol ? null : st.af, !!st.vol, { kies }),
      el('p', { class: 'meta' }, `${goed ? '% nat/droog goed per aantal dagen van tevoren, hoger is beter' : `gemiddeld ernaast in ${VAR[st.v].eh} per aantal dagen van tevoren`} · laatste ${st.p} dagen · ${st.vol ? 'jouw modellen uit Instellingen' : 'stippel = gemiddelde · tik een lijn om die uit te lichten'}`),
      el('div', { class: 'bedien' },
        st.vol ? el('span', { style: 'flex:1' }) : kiezer('Uitgelicht model', modellen, st.af, kies),
        el('button', { class: 'chip', type: 'button', 'aria-pressed': String(!!st.vol), onclick: () => { st.vol = !st.vol; toon(); } }, 'Zelf vergelijken')),
      heatmap(st));
    return kaart;
  }

  function voorspelGeschiedenis() {
    const st = staat.historie;
    const volgorde = inst.modellen.concat(S.modellen.filter(m => m !== 'Gemiddelde' && !inst.modellen.includes(m)));
    const besteC = cel(inst.periode, 'alle', '1', st.v), beste = (modellenZonderGem(besteC)[0] || {}).m;
    if (!st.gm || !volgorde.includes(st.gm)) st.gm = beste || volgorde[0];
    const kaart = el('section', { class: 'card pad', 'aria-label': 'Voorspelgeschiedenis', style: 'display:flex;flex-direction:column;gap:10px' },
      el('div', null, el('h2', { class: 'h2' }, 'Voorspelgeschiedenis'), el('p', { class: 'meta' }, 'Hoe de voorspelling voor een dag veranderde naarmate die dag dichterbij kwam')),
      el('div', { style: 'display:flex;gap:8px;align-items:center' },
        el('div', { style: 'position:relative;flex:1;min-width:0' },
          el('button', { class: 'chip', type: 'button', style: 'width:100%;justify-content:flex-start', 'aria-haspopup': 'listbox', 'aria-expanded': String(!!st.menu), onclick: () => { st.menu = !st.menu; toon(); } },
            el('span', { class: 'streep', style: 'height:14px;background:' + kleur(st.gm) }),
            el('span', { style: 'overflow:hidden;text-overflow:ellipsis' }, kortNaam(st.gm)),
            st.gm === beste ? el('span', { class: 'label ok' }, 'betrouwbaarst') : null,
            el('span', { style: 'margin-left:auto;display:flex' }, ico('neer', 'sm'))),
          st.menu ? el('div', { class: 'menu', role: 'listbox', 'aria-label': 'Model' }, volgorde.map((m, k) => el('button', {
            type: 'button', role: 'option', 'aria-selected': String(m === st.gm), style: k === inst.modellen.length ? 'border-top:1px solid var(--line)' : null,
            onclick: () => { st.gm = m; st.menu = false; toon(); } },
            el('span', { class: 'streep', style: 'background:' + kleur(m) }), el('span', { style: 'flex:1' }, m), m === beste ? el('span', { class: 'label ok' }, 'betrouwbaarst') : null))) : null),
        el('div', { class: 'seg', style: 'flex:none', role: 'group', 'aria-label': 'Weergave' }, [['waarde', 'Waarde'], ['afw', 'Afwijking']].map(([w, t]) =>
          el('button', { type: 'button', style: 'padding:0 10px', 'aria-pressed': String(w === st.gw), onclick: () => { st.gw = w; toon(); } }, t)))),
      el('p', { class: 'meta' }, `${VAR[st.v].naam} · ${st.gm}${st.gm === beste ? ' (betrouwbaarst op dag 1, laatste ' + inst.periode + ' dagen)' : ''} · ${st.gw === 'afw' ? 'afwijking' : 'voorspeld'} in ${VAR[st.v].eh}`));
    const plek = el('div', null, el('div', { class: 'skelet', style: 'height:200px' }));
    kaart.append(plek);
    laadGesch().then(G => {
      plek.replaceChildren();
      if (!G) { plek.append(leeg('Geen geschiedenis', 'De voorspelgeschiedenis is nog niet berekend.')); return; }
      const v = st.v, rijen = (G.modellen[st.gm] || {})[v];
      if (!rijen) { plek.append(leeg('Geen gegevens', 'Dit model heeft geen voorspellingen voor deze waarde.')); return; }
      const n = Math.min(st.gn, G.datums.length), gem = G.gemeten[v];
      const bereik = (S.bereik || {})[st.gm] || 10, geenWaarde = ((S.geen_waarde || {})[st.gm] || []).includes(v);
      if (geenWaarde) { plek.append(leeg('Geen gegevens', `${kortNaam(st.gm)} geeft geen ${VAR[v].naam.toLowerCase()}.`)); return; }
      const dec = v === 'zon' || v === 'neerslag' ? 1 : 1;
      const klasse = a => { const r = Math.abs(a) / MARGE[v]; return r <= 0.5 ? 1 : r <= 1 ? 2 : r <= 2 ? 3 : r <= 3 ? 4 : 5; };
      const tab = el('table', { style: 'table-layout:fixed;width:auto;min-width:100%' },
        el('thead', null, el('tr', null, el('th', { style: 'position:sticky;left:0;z-index:1;background:var(--surface);padding-left:12px;box-shadow:inset -1px 0 0 var(--line);width:88px;min-width:88px' }, VAR[v].eh),
          G.datums.slice(0, n).map(d => el('th', { class: 'num', style: 'min-width:52px;text-align:center;padding:0 4px' },
            el('a', { href: '#vergelijk/' + d, class: 'datumlink' }, fmtKort(d).replace(/^(\S+) /, '$1\u00a0')))))),
        el('tbody', null,
          el('tr', null, el('th', { scope: 'row', style: 'position:sticky;left:0;z-index:1;background:var(--surface);padding-left:12px;box-shadow:inset -1px 0 0 var(--line);font-size:12px;color:var(--ink)' }, 'Gemeten'),
            G.datums.slice(0, n).map((d, i) => el('td', { class: 'num', style: 'text-align:center;font-weight:500' + (G.status[i] === 'voorlopig' ? '' : ''), title: G.status[i] || 'nog niet gemeten' }, gem[i] == null ? '–' : getal(gem[i], dec)))),
          Array.from({ length: geenWaarde ? 0 : Math.min(10, bereik) }, (_, h) => el('tr', null,
            el('th', { scope: 'row', style: 'position:sticky;left:0;z-index:1;background:var(--surface);padding-left:12px;box-shadow:inset -1px 0 0 var(--line);font-size:12px;font-weight:400;color:var(--ink-muted);white-space:nowrap' }, `${h + 1} ${h ? 'dagen' : 'dag'} ervoor`),
            G.datums.slice(0, n).map((d, i) => {
              if (geenWaarde || h + 1 > bereik) return el('td', { class: 'nb', style: 'text-align:center;font-size:11px' }, 'n.b.');
              const x = rijen[i][h];
              if (x == null) return el('td', { style: 'text-align:center;color:var(--ink-muted)' }, '·');
              const m = gem[i];
              if (m == null) return el('td', { class: 'num', style: 'text-align:center' }, getal(x, dec));
              const a = x - m, k = klasse(a), binnen = Math.abs(a) <= MARGE[v] + 1e-9;
              return el('td', { class: 'num', title: `voorspeld ${getal(x, dec)}, gemeten ${getal(m, dec)}`,
                style: `text-align:center;background:var(--heat-${k});color:${k >= 4 ? 'var(--surface)' : 'var(--ink)'}` },
                st.gw === 'afw' ? teken(a, dec) : getal(x, dec), binnen ? el('span', { 'aria-label': ' binnen marge' }, ' ✓') : null);
            })))));
      const sc = el('div', { class: 'scrollx', style: 'margin:0 -12px' }, tab);
      plek.append(sc,
        el('p', { class: 'meta', style: 'margin-top:6px' }, `Donkerder = verder ernaast · ✓ = binnen ${VAR[v].marge || 'de marge (1 mm)'} · – = meting nog niet binnen (KNMI loopt ±2 dagen achter) · ${bereik < 10 ? kortNaam(st.gm) + ' voorspelt ' + bereik + (bereik === 1 ? ' dag' : ' dagen') + ' van tevoren · ' : ''}tik een datum voor Vergelijk · veeg voor eerdere dagen`),
        n < G.datums.length ? el('button', { class: 'lnk', type: 'button', onclick: () => { st.gn = Math.min(G.datums.length, st.gn + 14); toon(); } }, 'Eerdere dagen') : null);
      requestAnimationFrame(() => schaduwRand(sc));
    });
    return kaart;
  }
  function weekGrafiek(lijnen, weken, eh) {
    const W = 340, H = 180, L = 30, R = 84, T = 12, B = 22;
    const alle = lijnen.flatMap(l => l.r).filter(x => x != null);
    const ruw = Math.max(...alle, 0.5) * 1.1, stapY = ruw > 4 ? 2 : ruw > 2 ? 1 : 0.5, hi = Math.ceil(ruw / stapY) * stapY, n = weken.length;
    const x = j => L + (n === 1 ? 0.5 : j / (n - 1)) * (W - L - R), y = v => T + (hi - v) / hi * (H - T - B);
    const g = svg('svg', { class: 'grafiek', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Fout per week: ' + lijnen.map(l => l.m).join(', ') });
    for (let v = stapY; v <= hi + 1e-9; v += stapY) {
      g.append(svg('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: 'var(--line)', 'stroke-width': 1 }));
      g.append(svg('text', { x: L - 6, y: y(v) + 4, class: 'as', 'text-anchor': 'end' }, getal(v, stapY < 1 ? 1 : 0)));
    }
    g.append(svg('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, stroke: 'var(--ink)', 'stroke-width': 2 }));
    const stap = Math.max(1, Math.ceil(n / 6));
    weken.forEach((w, j) => { if (j % stap === 0) g.append(svg('text', { x: x(j), y: H - 6, class: 'as', 'text-anchor': 'middle' }, 'wk ' + isoWeek(w))); });
    const eind = [];
    for (const l of lijnen) {
      let d = '', pen = false;
      const los = [];
      l.r.forEach((v, j) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + x(j).toFixed(1) + ' ' + y(v).toFixed(1); if (!pen && (j === n - 1 || l.r[j + 1] == null)) los.push(j); pen = true; });
      g.append(svg('path', { d, fill: 'none', stroke: kleur(l.m), 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      for (const j of los) g.append(svg('circle', { cx: x(j), cy: y(l.r[j]), r: 3, fill: kleur(l.m) }));
      const k = l.r.length - 1 - [...l.r].reverse().findIndex(v => v != null);
      if (k < l.r.length && l.r[k] != null) eind.push({ m: l.m, y: y(l.r[k]), v: l.r[k] });
    }
    eind.sort((a, b) => a.y - b.y);
    for (let k = 1; k < eind.length; k++) if (eind[k].y - eind[k - 1].y < 15) eind[k].y = eind[k - 1].y + 15;
    const over = eind.length ? eind[eind.length - 1].y - (H - B) : 0;
    if (over > 0) eind.forEach(e => { e.y -= over; });
    for (const e of eind) g.append(svg('text', { x: W - R + 6, y: e.y + 4, class: 'waarde', style: ['GFS', 'JMA'].includes(e.m) ? null : 'fill:' + kleur(e.m) }, kortNaam(e.m) + ' ' + getal(e.v)));
    return g;
  }
  function isoWeek(s) { const d = datum(s); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); const j = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return Math.ceil(((d - j) / 864e5 + 1) / 7); }

  // ---------- Instellingen ----------
  function instellingen(main) {
    const modellen = S.modellen.filter(m => m !== 'Gemiddelde');
    const kaartM = el('section', { class: 'card', 'aria-label': 'Modellen in grafieken' },
      el('div', { style: 'padding:10px 12px' }, el('h2', { class: 'h2' }, 'Mijn modellen'), el('p', { class: 'meta' }, 'Kies max. 4 voor Vandaag, Vergelijk en de trend. De ranglijst telt altijd alle modellen mee.')));
    for (const m of modellen) {
      const aan = inst.modellen.includes(m);
      kaartM.append(el('label', { class: 'schakel' },
        el('input', { type: 'checkbox', checked: aan, disabled: !aan && inst.modellen.length >= 4, onchange: e => {
          inst.modellen = e.target.checked ? inst.modellen.concat(m) : inst.modellen.filter(x => x !== m);
          staat.vergelijk.aan = null; bewaar(); toon(); } }),
        el('span', { class: 'streep', style: 'background:' + kleur(m) }), el('span', null, m)));
    }
    main.append(
      el('section', { class: 'card' }, el('div', { class: 'rij', style: 'border-top:0' }, el('span', { class: 'naam' }, 'Locatie'), el('span', { class: 'grijs' }, 'KNMI-station Twente · vast'))),
      kaartM,
      el('section', { class: 'card pad', style: 'display:flex;flex-direction:column;gap:12px' },
        el('h2', { class: 'h2' }, 'Standaardweergave'),
        el('div', null, el('p', { class: 'meta', style: 'margin-bottom:6px' }, 'Periode'), seg([['30', '30 dagen'], ['90', '90 dagen'], ['365', '365 dagen']], inst.periode, w => { inst.periode = w; staat.ranglijst.p = staat.historie.p = null; bewaar(); toon(); }, 'Standaardperiode')),
        kiezer('Voorspeld van tevoren', Array.from({ length: 10 }, (_, k) => [String(k + 1), `${k + 1} ${k ? 'dgn' : 'dg'}`]), inst.dag, w => { inst.dag = w; staat.ranglijst.h = null; bewaar(); toon(); }),
        el('div', null, el('p', { class: 'meta', style: 'margin-bottom:6px' }, 'Wind tonen in'), seg([['ms', 'm/s'], ['kmh', 'km/u'], ['bft', 'Beaufort']], inst.wind, w => { inst.wind = w; bewaar(); toon(); }, 'Windeenheid')),
        el('p', { class: 'meta' }, 'Temperatuur in °C, regen in mm, zon in uren. Bij Beaufort staan afwijkingen in m/s.')));
  }

  // Wens of verbetering (via het uitschuifmenu): gaat als issue naar de privé repo meteosync-wensen.
  // De sleutel (fine-grained token, alleen Issues op die repo) staat alleen op dit toestel.
  let wensVan = '#vandaag';
  const WENS_API = 'https://api.github.com/repos/ajexterkate/meteosync-wensen/issues';
  function lees(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function zet(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* geen opslag */ } }
  function wensScherm(main) {
    const sleutel = lees('meteosync-wens-sleutel');
    const van = wensVan.slice(1) || 'vandaag';
    const status = el('p', { class: 'meta', role: 'status', style: 'margin:0' });
    if (!sleutel) {
      const veld = el('input', { type: 'password', class: 'veld', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Sleutel', placeholder: 'github_pat_…' });
      main.append(el('section', { class: 'card pad stapel' },
        el('h2', { class: 'h2' }, 'Eenmalig instellen'),
        el('p', { style: 'margin:0' }, 'Plak de sleutel voor je privé wensenlijst. Hij blijft alleen op deze telefoon.'),
        veld,
        el('button', { type: 'button', class: 'knop', onclick: () => {
          const v = veld.value.trim();
          if (!/^(github_pat_|ghp_)\w{20,}$/.test(v)) { status.textContent = 'Dit lijkt geen sleutel. Hij begint met github_pat_.'; return; }
          zet('meteosync-wens-sleutel', v); toon(); } }, 'Bewaren'),
        status));
      return;
    }
    const tekst = el('textarea', { class: 'veld', rows: '6', 'aria-label': 'Je wens', placeholder: 'Wat wil je anders of erbij?' });
    tekst.value = lees('meteosync-wens-concept');
    tekst.addEventListener('input', () => zet('meteosync-wens-concept', tekst.value));
    const knop = el('button', { type: 'button', class: 'knop' }, 'Versturen');
    knop.addEventListener('click', async () => {
      const w = tekst.value.trim();
      if (!w) { status.textContent = 'Typ eerst je wens.'; tekst.focus(); return; }
      knop.disabled = true; status.textContent = 'Versturen…';
      const eerste = w.split('\n')[0];
      const body = `${w}\n\n---\nScherm: ${van} · versie ${VERSIE} · ${new Date().toLocaleString('nl-NL')}`;
      try {
        const r = await fetch(WENS_API, { method: 'POST', headers: { Authorization: 'Bearer ' + sleutel, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: eerste.length > 70 ? eerste.slice(0, 67) + '…' : eerste, body }) });
        if (r.ok) { tekst.value = ''; zet('meteosync-wens-concept', ''); status.textContent = 'Verstuurd. Maandag komt hij langs in de wensenronde.'; }
        else status.textContent = r.status === 401 ? 'De sleutel klopt niet of is verlopen. Wis hem hieronder en plak een nieuwe.' : r.status === 403 || r.status === 404 ? 'De sleutel heeft geen toegang tot de wensenlijst. Wis hem en maak er een met Issues: lezen en schrijven.' : `Versturen lukte niet (fout ${r.status}). Je tekst blijft bewaard.`;
      } catch (e) { status.textContent = 'Geen verbinding. Je tekst blijft bewaard; probeer het straks opnieuw.'; }
      knop.disabled = false;
    });
    main.append(
      el('section', { class: 'card pad stapel' },
        el('p', { class: 'meta', style: 'margin:0' }, `Vanaf ${van} · versie ${VERSIE}, gaat automatisch mee`),
        tekst, knop, status),
      el('section', { class: 'card' }, el('button', { type: 'button', class: 'rij rijknop', onclick: () => { zet('meteosync-wens-sleutel', ''); toon(); } },
        el('span', { class: 'naam' }, 'Sleutel wissen'), el('span', { class: 'grijs' }, 'alleen op deze telefoon'))));
  }

  // Hoe werkt MeteoSync? (via het uitschuifmenu)
  function hoeWerkt(main) {
    const u = uitleg(); u.open = true;
    main.append(u,
      el('section', { class: 'card pad' }, el('h2', { class: 'h2' }, 'Bronnen'),
        el('p', { style: 'margin:6px 0 0' }, 'Voorspellingen: Open-Meteo (9 modellen, run 00 UTC). Metingen: KNMI-station Twente (290). Voorlopige metingen worden later definitief; scores worden bij elke run opnieuw berekend.'),
        el('p', { class: 'meta', style: 'margin-top:6px' }, `App-versie ${VERSIE} · scores berekend ${fmtStempel(S.berekend)}`)));
  }

  laad();
  toon();
})();
