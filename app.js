// app.js: Channel Desk, one page with six tabs (#overview, #videos, #analytics, #soon, #notes, #links), each optionally followed
// by a channel (#videos/obh, #videos/kids). Data: analytics.json and data.json (main, written by the Mac every 15 minutes) and the
// public YouTube feeds (youtube.json, youtube-obh.json and youtube-kids.json on live-data, written by GitHub every 15 minutes).
// Charts are plain SVG drawn here; every number and finding is worked out in the page. No AI anywhere.
(() => {
  const REPO = 'kaustin923/turns-out-dashboard', TARGET = 4, GOOD = 60;
  const PL = ['YouTube', 'TikTok', 'Instagram'], PC = { YouTube: 'yt', TikTok: 'tt', Instagram: 'ig' };
  const CHS = ['turnsout', 'obh', 'kids'], CC = { turnsout: 'to', obh: 'obh', kids: 'dih' }, NAMES = { turnsout: 'Turns Out', obh: 'Okay But How', kids: 'Do I Have To?' };
  // Do I Have To? is a kids channel: YouTube only (TikTok and Instagram are 13+), one video a day
  const PLS = { kids: ['YouTube'] }, plOf = (c) => PLS[c] || PL, TGT = { kids: 1 }, target = (c) => TGT[c] ?? TARGET;
  const YTID = { turnsout: 'UCtmU7HMr2vINZPzE5QyMZ7A', obh: 'UCLbwaCjAvlOVcYvRpicZuLQ', kids: 'UCuUhv997_4jSoWG_B3H9Pdw' };
  const HANDLE = { turnsout: { YouTube: '@turnsoutminute', TikTok: '@turnsoutminute', Instagram: '@turnsoutminute' },
    obh: { YouTube: '@okaybuthowstudio', TikTok: '@okay.but.how8', Instagram: '@okaybuthowstudio' }, kids: { YouTube: '@doihavetoshow' } };
  const LINKS = { turnsout: { YouTube: 'https://www.youtube.com/@turnsoutminute', TikTok: 'https://www.tiktok.com/@turnsoutminute', Instagram: 'https://www.instagram.com/turnsoutminute/' },
    obh: { YouTube: 'https://www.youtube.com/@okaybuthowstudio', TikTok: 'https://www.tiktok.com/@okay.but.how8', Instagram: 'https://www.instagram.com/okaybuthowstudio/' },
    kids: { YouTube: 'https://www.youtube.com/@doihavetoshow' } };
  const TABS = { overview: 'Overview', videos: 'Videos', analytics: 'Analytics', soon: 'Coming soon', notes: 'Notes', links: 'Links' };
  const ICON = {
    YouTube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/></svg>',
    TikTok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 3c.4 2.3 1.9 3.8 4.2 4v3.1a7.4 7.4 0 0 1-4.2-1.4v6.4A5.9 5.9 0 1 1 10.7 9v3.2a2.7 2.7 0 1 0 2.7 2.7V3z"/></svg>',
    Instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 3-3 3 3 0 0 1-3 3zm4.9-9.1a1.1 1.1 0 1 0 1.1 1.1 1.1 1.1 0 0 0-1.1-1.1zM21 8.3a5.4 5.4 0 0 0-1.5-3.8A5.4 5.4 0 0 0 15.7 3C14.2 3 9.8 3 8.3 3a5.4 5.4 0 0 0-3.8 1.5A5.4 5.4 0 0 0 3 8.3C3 9.8 3 14.2 3 15.7a5.4 5.4 0 0 0 1.5 3.8A5.4 5.4 0 0 0 8.3 21c1.5.1 5.9.1 7.4 0a5.4 5.4 0 0 0 3.8-1.5 5.4 5.4 0 0 0 1.5-3.8c.1-1.5.1-5.9 0-7.4zm-2.1 9.6a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-5.2.4s-4.1.1-5.2-.4a3 3 0 0 1-1.7-1.7c-.5-1.2-.4-4-.4-5.2s-.1-4.1.4-5.2a3 3 0 0 1 1.7-1.7C8.1 4.5 10.8 4.6 12 4.6s4.1-.1 5.2.4a3 3 0 0 1 1.7 1.7c.5 1.2.4 4 .4 5.2s.1 4.1-.4 5.3z"/></svg>',
  };
  // status icons: a status colour is never shown without its icon and a word
  const S = {
    good: '<svg class="sicon good" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    warning: '<svg class="sicon warning" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 22.5 21h-21z" fill="currentColor"/><path d="M12 9v5" stroke="#1a1712" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.4" fill="#1a1712"/></svg>',
    serious: '<svg class="sicon serious" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="currentColor"/><path d="M12 7v6.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17" r="1.4" fill="#fff"/></svg>',
    critical: '<svg class="sicon critical" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8l6 6v8l-6 6H8l-6-6V8z" fill="currentColor"/><path d="M9 9l6 6M15 9l-6 6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
    info: '<svg class="sicon info" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="7.6" r="1.3" fill="currentColor"/></svg>',
  };
  const STATUS = {   // schedule statuses: [icon, word]
    Public: ['good', 'Public'], Scheduled: ['info', 'Scheduled'], Planned: ['info', 'Planned'], Posting: ['critical', 'Stuck at Posting'],
    Held: ['warning', 'Held'], 'To be made': ['info', 'To be made'], Overdue: ['serious', 'Overdue'], Missed: ['serious', 'Missed'],
  };
  const SICON = {
    Planned: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>',
    Scheduled: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    'To be made': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="3.2 3"/></svg>',
  };
  const sChip = (st) => SICON[st] ? SICON[st].replace('<svg', '<svg class="sicon info"') : S[(STATUS[st] || ['info'])[0]];

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = (n) => n == null || Number.isNaN(n) ? '–' : Math.round(n).toLocaleString('en-US');
  const short = (n) => n == null ? '–' : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : String(Math.round(n));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safe = (u) => (/^https:\/\//.test(u || '') ? u : null);
  const ago = (iso) => { if (!iso) return 'never'; const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
  const tfmt = (d, o) => new Date(d).toLocaleString('en-US', o);
  const when = (iso) => tfmt(iso, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const hm = (iso) => tfmt(iso, { hour: 'numeric', minute: '2-digit' });
  const dkey = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const dayName = (k) => { const t = dkey(Date.now()), tm = dkey(Date.now() + 864e5); return k === t ? 'Today' : k === tm ? 'Tomorrow' : tfmt(k + 'T12:00', { weekday: 'long' }); };
  const secs = (s) => { if (!s) return null; const p = String(s).split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; };
  const mmss = (s) => s == null ? '–' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  const median = (a) => { const b = a.filter((x) => x != null).sort((x, y) => x - y); if (!b.length) return null; const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  const ytId = (v) => v.YouTube && v.YouTube.url ? ((v.YouTube.url.split('shorts/')[1] || '').slice(0, 11) || null) : null;
  const thumb = (id) => id ? `<img src="https://i.ytimg.com/vi/${id}/hq720.jpg" alt="" loading="lazy" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='https://i.ytimg.com/vi/${id}/hqdefault.jpg'}else{this.remove()}">` : '';
  const vlink = (v) => safe((v.YouTube && v.YouTube.url) || (v.Instagram && v.Instagram.url) || (v.TikTok && v.TikTok.url));
  const trunc = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);
  const noEmoji = (s) => String(s || '').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').trim();

  const state = { a: null, d: null, tab: 'overview', ch: 'all', pl: 'all', vsort: 'new', noteKind: 'all' };
  try { const s = JSON.parse(localStorage.getItem('desk') || '{}'); if (TABS[s.tab]) state.tab = s.tab; if (s.ch === 'all' || CHS.includes(s.ch)) state.ch = s.ch; if (s.vsort) state.vsort = s.vsort; } catch (e) { /* no storage */ }
  const inScope = (ch) => state.ch === 'all' || state.ch === ch;

  // ---------- data ----------
  async function file(ref, name) {
    const tries = [
      () => fetch(`https://api.github.com/repos/${REPO}/contents/${name}?ref=${ref}`, { headers: { Accept: 'application/vnd.github.raw+json' }, cache: 'no-store' }),
      () => fetch(`https://raw.githubusercontent.com/${REPO}/${ref}/${name}?t=${Date.now()}`, { cache: 'no-store' }),
      () => fetch(`${name}?t=${Date.now()}`, { cache: 'no-store' }),
    ];
    if (/^(localhost|127\.)/.test(location.hostname)) tries.unshift(tries.pop());   // testing on this machine: the local copy first
    for (const t of tries) { try { const r = await t(); if (r.ok) return await r.json(); } catch (e) { /* next */ } }
    return null;
  }

  function prepare(a, feeds) {
    const byId = {}; for (const f of feeds) for (const v of (f && f.videos) || []) byId[v.id] = v;
    a.videos = (a.videos || []).filter((v) => v && v.title && CHS.includes(v.channel));
    for (const v of a.videos) {
      const y = v.YouTube, f = y && byId[ytId(v)];
      if (f && f.views != null) { y.views = Math.max(y.views || 0, f.views); if (f.likes != null) y.likes = f.likes; }
      v.total = PL.reduce((s, p) => s + ((v[p] && v[p].views) || 0), 0);
      const yv = v.YouTube && v.YouTube.views >= 20;   // watch-through from a handful of views says nothing
      v.stayed = yv && v.YouTube.stayed > 0 ? v.YouTube.stayed : null; v.watched = yv && v.YouTube.avgView > 0 ? v.YouTube.avgView : null;
      v.lengthS = secs(v.length); v.hours = Math.max(0.25, (Date.now() - new Date(v.published)) / 3.6e6); v.day = dkey(v.published);
      v.paid = !!v.note;
    }
    a.channels = a.channels || [];
    a.feedCheckedAt = feeds.map((f) => f && f.checkedAt).filter(Boolean).sort().pop();
    return a;
  }
  const chan = (id) => (state.a.channels.find((c) => c.id === id) || { id, name: NAMES[id], followers: {}, schedule: [], links: LINKS[id] });
  const vids = (ch = state.ch) => state.a.videos.filter((v) => ch === 'all' || v.channel === ch);

  function histTotals(ch) {   // [{t, views, by:{YouTube..}}] for one channel, or both summed
    return (state.a.history || []).filter((h) => h.turnsout && h.obh).map((h) => {   // readings from before a channel existed count it as 0
      const by = {}; for (const p of PL) by[p] = (ch === 'all' ? CHS : [ch]).reduce((s, c) => s + (((h[c] || {}).views || {})[p] || 0), 0);
      return { t: +new Date(h.t), by, views: PL.reduce((s, p) => s + by[p], 0) };
    }).sort((x, y) => x.t - y.t);
  }
  function viewsToday(ch) {
    const h = histTotals(ch); if (h.length < 2) return null;
    const mid = new Date(); mid.setHours(0, 0, 0, 0);
    const before = h.filter((x) => x.t <= +mid).pop(); if (!before) return null;
    return Math.max(0, h[h.length - 1].views - before.views);
  }
  function followers(ch) {
    const by = {}; for (const p of PL) { const xs = (ch === 'all' ? CHS : [ch]).map((c) => (chan(c).followers || {})[p]).filter((x) => x != null); by[p] = xs.length ? xs.reduce((a, b) => a + b, 0) : null; }
    const known = PL.filter((p) => by[p] != null); return { by, total: known.length ? known.reduce((s, p) => s + by[p], 0) : null };
  }
  function sched(ch) { return (chan(ch).schedule || []).map((r) => ({ ...r, ch })); }
  function slotsOf(rows) {   // group platform rows into slots: one per time and title
    const m = new Map();
    // one slot per video and day (the platforms go out a few minutes apart); open slots stay one per time
    for (const r of rows) { const day = r.day || dkey(r.when), k = r.status === 'To be made' ? 'open|' + r.when : day + '|' + r.title; if (!m.has(k)) m.set(k, { when: r.when, day, title: r.title, ch: r.ch, rows: [] }); const sl = m.get(k); sl.rows.push(r); if (r.when < sl.when) sl.when = r.when; }
    return [...m.values()]
      .sort((x, y) => x.when.localeCompare(y.when));
  }
  function effStatus(r) {
    const late = Date.now() - new Date(r.when) > 20 * 60000;
    if (r.status === 'Planned' && late) return 'Overdue';
    if (r.status === 'To be made' && late) return 'Missed';
    return r.status;
  }
  function postsToday(ch) {
    const t = dkey(Date.now()), posted = vids(ch).filter((v) => v.day === t).length;
    const cs = ch === 'all' ? CHS : [ch]; let planned = 0, open = 0;
    for (const c of cs) for (const s of slotsOf(sched(c).filter((r) => r.day === t))) {
      if (s.rows.some((r) => r.status === 'Public')) continue;
      const st = s.rows.map(effStatus);
      if (st.every((x) => x === 'To be made' || x === 'Missed')) { if (st.includes('To be made')) open++; } else if (!st.every((x) => x === 'Missed')) planned++;
    }
    return { posted, planned, open, target: cs.reduce((s, c) => s + target(c), 0) };
  }

  // ---------- tooltip ----------
  const tipEl = $('#tip'); let tips = [];
  const tipId = (html) => { tips.push(html); return tips.length - 1; };
  function showTip(html, x, y) {
    tipEl.innerHTML = html; tipEl.classList.add('on');
    const w = tipEl.offsetWidth, h = tipEl.offsetHeight, vw = innerWidth;
    let left = x + 14, top = y + 14; if (left + w > vw - 8) left = Math.max(8, x - w - 14); if (top + h > innerHeight - 8) top = Math.max(8, y - h - 14);
    tipEl.style.left = left + 'px'; tipEl.style.top = top + 'px';
  }
  const hideTip = () => tipEl.classList.remove('on');
  document.addEventListener('pointermove', (e) => { const t = e.target.closest && e.target.closest('[data-tip]'); if (t) showTip(tips[+t.dataset.tip] || '', e.clientX, e.clientY); else if (!e.target.closest || !e.target.closest('.xhover')) hideTip(); });
  document.addEventListener('pointerleave', hideTip); addEventListener('scroll', hideTip, { passive: true });
  const trow = (cls, name, val) => `<div class="row"><span class="dot ${cls}"></span>${esc(name)}<span class="v">${val}</span></div>`;

  // ---------- chart helpers (SVG, sized to the container so text never shrinks on a phone) ----------
  function nice(max, n = 4) {
    if (!(max > 0)) return { max: 1, step: 1, ticks: [0, 1] };
    const raw = max / n, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p, step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
    const top = Math.ceil(max / step) * step, ticks = []; for (let v = 0; v <= top + step / 2; v += step) ticks.push(v);
    return { max: top, step, ticks };
  }
  const width = (el) => Math.max(260, Math.floor(el.clientWidth || el.parentElement.clientWidth || 600));
  const emptyChart = (el, msg) => { el.innerHTML = `<p class="empty">${esc(msg)}</p>`; };
  const legend = (el, items) => { if (el) el.innerHTML = items.map(([cls, name, line]) => `<span><i class="${line ? 'line ' : ''}bg-${cls}"></i>${esc(name)}</span>`).join(''); };

  // line chart over time or hours, with a crosshair (time) or nearest-point (hours) tooltip
  function lineChart(el, series, o = {}) {
    const all = series.flatMap((s) => s.pts);
    if (!series.length || all.length < 2) return emptyChart(el, o.empty || 'No data yet.');
    const W = width(el), H = o.h || (W < 500 ? 220 : 260), L = 46, R = o.endLabels ? Math.min(150, W * .28) : 14, T = 12, B = 30;
    const x0 = o.x0 ?? Math.min(...all.map((p) => p[0])), x1 = o.x1 ?? Math.max(...all.map((p) => p[0])), yN = nice(Math.max(...all.map((p) => p[1])) || 1);
    const X = (x) => L + (W - L - R) * (x - x0) / Math.max(1e-9, x1 - x0), Y = (v) => T + (H - T - B) * (1 - v / yN.max);
    let g = '';
    for (const v of yN.ticks) g += `<line class="gl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${short(v)}</text>`;
    g += `<line class="base" x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}"/>`;
    for (const [xv, lab] of (o.xticks || [])(x0, x1, W)) g += `<line class="gl" x1="${X(xv)}" x2="${X(xv)}" y1="${Y(0)}" y2="${Y(0) + 4}"/><text x="${X(xv)}" y="${H - 10}" text-anchor="middle">${esc(lab)}</text>`;
    const labels = [];
    for (const s of series) {
      if (!s.pts.length) continue;
      const d = s.pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('');
      g += `<path d="${d}" fill="none" class="st-${s.cls}" stroke-width="${s.w || 2}" stroke-linejoin="round" stroke-linecap="round" ${s.faint ? 'opacity=".45"' : ''}/>`;
      const last = s.pts[s.pts.length - 1];
      if (o.endDots !== false) g += `<circle cx="${X(last[0])}" cy="${Y(last[1])}" r="4" class="f-${s.cls}" stroke="var(--panel)" stroke-width="2"/>`;
      if (o.endLabels && s.label !== false) labels.push({ y: Y(last[1]), x: W - R, text: s.label || s.name, val: last[1] });
    }
    // end labels, nudged apart so they never overlap
    labels.sort((a, b) => a.y - b.y); for (let i = 1; i < labels.length; i++) if (labels[i].y - labels[i - 1].y < 31) labels[i].y = labels[i - 1].y + 31;
    for (const l of labels) g += `<text class="lab" x="${l.x + 9}" y="${l.y - 1}">${esc(trunc(l.text, Math.floor(R / 7)))}</text><text x="${l.x + 9}" y="${l.y + 13}">${fmt(l.val)}</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(o.aria || 'Line chart')}">${g}<line class="xh" y1="${T}" y2="${Y(0)}" x1="0" x2="0" visibility="hidden"/><g class="hl"></g><rect class="hit xhover" x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"/></svg>`;
    const svg = el.querySelector('svg'), xh = svg.querySelector('.xh'), hl = svg.querySelector('.hl'), hit = svg.querySelector('.hit');
    hit.addEventListener('pointermove', (e) => {
      const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width, py = (e.clientY - r.top) * H / r.height;
      if (o.mode === 'nearest') {
        let best = null; for (const s of series) for (const p of s.pts) { const dx = X(p[0]) - px, dy = Y(p[1]) - py, dd = dx * dx + dy * dy; if (!best || dd < best.dd) best = { s, p, dd }; }
        if (!best) return; xh.setAttribute('visibility', 'hidden');
        hl.innerHTML = `<circle cx="${X(best.p[0])}" cy="${Y(best.p[1])}" r="5" class="f-${best.s.cls}" stroke="var(--panel)" stroke-width="2"/>`;
        showTip(`<b>${esc(best.s.name)}</b>${trow(best.s.cls, o.xname ? o.xname(best.p[0]) : '', fmt(best.p[1]) + ' views')}`, e.clientX, e.clientY);
      } else {
        const xv = x0 + (x1 - x0) * Math.min(1, Math.max(0, (px - L) / (W - L - R)));
        let rows = '', dots = '', at = null;
        for (const s of series) { if (!s.pts.length) continue; const p = s.pts.reduce((b, q) => Math.abs(q[0] - xv) < Math.abs(b[0] - xv) ? q : b); at = at ?? p[0]; rows += trow(s.cls, s.name, fmt(p[1])); dots += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5" class="f-${s.cls}" stroke="var(--panel)" stroke-width="2"/>`; }
        xh.setAttribute('x1', X(at)); xh.setAttribute('x2', X(at)); xh.setAttribute('visibility', 'visible'); hl.innerHTML = dots;
        showTip(`<b>${esc(o.xname ? o.xname(at) : at)}</b>${rows}`, e.clientX, e.clientY);
      }
    });
    hit.addEventListener('pointerleave', () => { xh.setAttribute('visibility', 'hidden'); hl.innerHTML = ''; hideTip(); });
  }
  const timeTicks = (x0, x1, W) => {
    const span = (x1 - x0) / 3.6e6, want = Math.max(2, Math.floor(W / 110)), steps = [1, 2, 3, 4, 6, 12, 24, 48];
    const st = steps.find((s) => span / s <= want) || 48, out = [], d = new Date(x0); d.setMinutes(0, 0, 0);
    while (+d < x0 || d.getHours() % st) d.setHours(d.getHours() + 1);
    for (; +d <= x1; d.setHours(d.getHours() + st)) out.push([+d, d.getHours() === 0 ? tfmt(d, { month: 'short', day: 'numeric' }) : tfmt(d, { hour: 'numeric' })]);
    return out;
  };

  // horizontal bars: rows [{label, sub, parts:[[cls, value, name]], value, tip, ch}]
  function hbars(el, rows, o = {}) {
    if (!rows.length) return emptyChart(el, o.empty || 'No data yet.');
    const W = width(el), narrow = W < 560, LW = narrow ? 0 : Math.min(260, W * .34), VW = o.valW || 58, bh = o.bh || 14;
    const rowH = narrow ? bh + 28 : Math.max(bh + 14, 30), T = o.ref != null ? 18 : 4, H = T + rows.length * rowH + 6;
    const max = o.max || Math.max(...rows.map((r) => r.value || 0), 1), bx = LW + (narrow ? 0 : 12), bw = W - bx - VW - 6;
    const S = (v) => bw * v / max;
    let g = '';
    if (o.ref != null) g += (narrow ? '' : `<line class="ref" x1="${bx + S(o.ref)}" x2="${bx + S(o.ref)}" y1="${T - 4}" y2="${H - 4}"/>`) + `<text x="${bx + S(o.ref)}" y="${T - 7}" text-anchor="middle" class="lab">${esc(o.refLabel || o.ref)}</text>`;
    rows.forEach((r, i) => {
      const y0 = T + i * rowH, by = narrow ? y0 + 20 : y0 + (rowH - bh) / 2;
      const lab = `<tspan class="${r.ch ? 'chm-' + r.ch : ''}">●</tspan> ${esc(trunc(r.label, narrow ? Math.floor(W / 7.4) : Math.floor(LW / 6.9)))}`;
      g += narrow ? `<text class="lab" x="0" y="${y0 + 13}">${lab}</text>` : `<text class="lab" x="${LW}" y="${by + bh / 2 + 4}" text-anchor="end">${lab}</text>`;
      if (o.track) g += `<rect x="${bx}" y="${by}" width="${Math.max(0, S(o.track(r)))}" height="${bh}" rx="4" fill="var(--panel-2)" stroke="var(--line)"/>`;
      let x = bx; const parts = r.parts.filter((p) => p[1] > 0);
      parts.forEach((p, j) => { const w = S(p[1]), gap = j < parts.length - 1 ? 2 : 0; if (w - gap > 0.5) g += `<rect x="${x}" y="${by}" width="${Math.max(1, w - gap)}" height="${bh}" rx="${Math.min(4, (w - gap) / 2)}" class="f-${p[0]}"/>`; x += w; });
      if (o.ref != null && narrow) g += `<line class="ref" x1="${bx + S(o.ref)}" x2="${bx + S(o.ref)}" y1="${by - 3}" y2="${by + bh + 3}"/>`;
      let vx = bx + Math.max(S(r.value), o.track ? S(o.track(r)) : 0) + 6;
      if (o.ref != null && vx < bx + S(o.ref) + 4 && vx > bx + S(o.ref) - 40) vx = bx + S(o.ref) + 6;   // never write the value across the reference line
      g += `<text class="val" x="${vx}" y="${by + bh / 2 + 4}">${esc(r.valueLabel ?? fmt(r.value))}</text>`;
      g += `<rect class="hit" x="0" y="${y0}" width="${W}" height="${rowH}" data-tip="${tipId(r.tip)}"/>`;
    });
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(o.aria || 'Bar chart')}">${g}</svg>`;
  }

  const videoTip = (v, extra = '') => `<b>${esc(v.title)}</b><div style="color:var(--muted)">${NAMES[v.channel]} · ${esc(when(v.published))}</div>${PL.filter((p) => v[p]).map((p) => trow(PC[p], p, fmt(v[p].views))).join('')}${trow('', 'Total', fmt(v.total))}${extra}`;

  // ---------- Overview ----------
  function renderOverview() {
    const ch = state.ch, vs = vids(ch), tot = vs.reduce((s, v) => s + v.total, 0), td = viewsToday(ch), fo = followers(ch), pt = postsToday(ch);
    const split = (fn) => ch === 'all' ? CHS.map((c) => `<span><span class="dot ${CC[c]}"></span>${NAMES[c]} ${fn(c)}</span>`).join('') : '';
    const tile = (label, num, small) => `<div class="tile"><div class="label">${label}</div><div class="num">${num}</div><div class="small">${small}</div></div>`;
    const meter = (p) => `<div class="meter" aria-hidden="true">${Array.from({ length: p.target }, (_, i) => `<i class="${i < p.posted ? 'on' : i < p.posted + p.planned ? 'plan' : ''}"></i>`).join('')}</div>`;
    const week = vs.filter((v) => v.hours <= 24 * 7).length;
    $('#ov-tiles').innerHTML = [
      tile('Total views', fmt(tot), split((c) => fmt(vids(c).reduce((s, v) => s + v.total, 0))) || `<span>All platforms, ${vs.length} videos</span>`),
      tile('Views today', td == null ? '–' : '+' + fmt(td), split((c) => { const x = viewsToday(c); return x == null ? '–' : '+' + fmt(x); }) || '<span>Since midnight, all platforms</span>'),
      tile('Followers', fmt(fo.total), PL.map((p) => `<span><span class="dot ${PC[p]}"></span>${p} ${fmt(fo.by[p])}</span>`).join('')),
      tile('Videos posted', fmt(vs.length), split((c) => fmt(vids(c).length)) || `<span>${week} in the last 7 days</span>`),
      tile('Posted today', `${pt.posted}<small>of ${pt.target}</small>`, `${meter(pt)}<span>${pt.planned ? `${pt.planned} more planned today` : 'Nothing else planned today'}${pt.open ? ` · ${pt.open} open` : ''}</span>`),
    ].join('');
    // channel cards
    const cards = (ch === 'all' ? CHS : [ch]).map((c) => {
      const cv = vids(c), f = followers(c), p = postsToday(c), cc = chan(c), links = cc.links || LINKS[c], t2 = viewsToday(c);
      return `<section class="card chcard ${CC[c]}"><div class="chtop"><h2 class="chname"><span class="dot ${CC[c]}"></span>${esc(cc.name || NAMES[c])}</h2><p class="angle">${esc(cc.angle || '')}</p></div>
        <div class="kpis"><div class="kpi"><b>${short(cv.reduce((s, v) => s + v.total, 0))}</b><span>views</span></div><div class="kpi"><b>${t2 == null ? '–' : '+' + short(t2)}</b><span>today</span></div>
        <div class="kpi"><b>${fmt(f.total)}</b><span>followers</span></div><div class="kpi"><b>${p.posted}/${p.target}</b><span>posted today</span></div></div>
        <div class="plinks">${plOf(c).map((pl) => `<a class="plink ${PC[pl]}" href="${esc(safe(links[pl]) || LINKS[c][pl])}" target="_blank" rel="noopener"><span class="ico">${ICON[pl]}</span><span class="pl"><b>${pl}</b><small>${esc(HANDLE[c][pl])}</small></span><span class="fol"><b>${fmt(f.by[pl])}</b>followers</span></a>`).join('')}</div></section>`;
    });
    $('#ov-channels').innerHTML = cards.join('');
    $('#ov-channels').className = ch === 'all' ? 'grid-3' : 'grid-2';
    alerts(); hero(); growth(); platformSplit();
  }

  function alerts() {
    const out = [], add = (lvl, tag, html) => out.push(`<li>${S[lvl]}<div><span class="stag">${tag}</span>${html}</div></li>`);
    const cs = state.ch === 'all' ? CHS : [state.ch], t = dkey(Date.now());
    for (const c of cs) for (const r of sched(c)) {
      const st = effStatus(r), nm = `<b>${esc(noEmoji(r.title))}</b> on ${r.platform} (${NAMES[c]}, ${esc(hm(r.when))})`;
      if (st === 'Posting') add('critical', 'Stuck at Posting', `${nm}: the poster started but did not confirm. Check it by hand on ${r.platform}.`);
      else if (st === 'Overdue') add('serious', 'Overdue', `${nm} is past its time and not up yet.`);
      else if (st === 'Held') add('warning', 'Held', `${nm} is held.`);
    }
    // an empty slot is not flagged here (Kyle, 12-15): filling the day is the schedule's job, not a public warning
    for (const p of ['TikTok', 'Instagram']) {
      const z = vids().filter((v) => v[p] && v.hours > 3 && v.hours < 72 && !(v[p].views > 0));
      if (z.length) add('warning', `Zero views on ${p}`, `${z.slice(0, 4).map((v) => `<b>${esc(noEmoji(v.title))}</b>`).join(', ')}: shown to nobody after 3+ hours. Check it in ${p}'s app.`);
    }
    const ys = vids().filter((v) => v.YouTube && v.hours > 2 && v.hours < 48 && (v.YouTube.views || 0) <= 2);
    if (ys.length) add('warning', 'Held back on YouTube', `${ys.slice(0, 4).map((v) => `<b>${esc(noEmoji(v.title))}</b>`).join(', ')}: almost no YouTube views after 2+ hours.`);
    const age = (Date.now() - new Date(state.a.generatedAt)) / 6e4;
    if (age > 60) add('serious', 'Stale numbers', `The Mac last published numbers ${ago(state.a.generatedAt)}. It may be asleep, or the 15-minute job stopped.`);
    $('#ov-alerts').innerHTML = out.join('') || `<li>${S.good}<div><span class="stag">All clear</span>Nothing needs attention: no stuck or overdue posts, and every recent post is being shown.</div></li>`;
  }

  function hero() {
    const pool = vids().filter((v) => !v.paid), recent = pool.filter((v) => v.hours <= 24);
    const v = [...(recent.length ? recent : pool)].sort((a, b) => b.total - a.total)[0], h = $('#ov-hero');
    if (!v) { h.innerHTML = '<span class="badge">Best video</span><h3>No videos yet</h3>'; return; }
    const link = vlink(v); h.href = link || '#videos'; h.target = link ? '_blank' : ''; h.rel = 'noopener';
    h.innerHTML = `${thumb(ytId(v))}<span class="badge">${recent.length ? 'Best of the last 24 hours' : 'Most watched'}</span><h3>${esc(v.title)}</h3>
      <p><span class="dot ${CC[v.channel]}"></span> ${NAMES[v.channel]} · ${fmt(v.total)} views in ${v.hours < 48 ? Math.round(v.hours) + ' hours' : Math.round(v.hours / 24) + ' days'} · ${PL.filter((p) => v[p]).map((p) => `${p} ${fmt(v[p].views)}`).join(' · ')}</p>`;
  }

  function growth() {
    const el = $('#ov-growth'), ch = state.ch;
    let series;
    if (ch === 'all') { series = CHS.map((c) => ({ name: NAMES[c], cls: CC[c], pts: histTotals(c).map((h) => [h.t, h.views]) })); $('#ov-growth-title').textContent = 'Views over time'; $('#ov-growth-hint').textContent = 'Total views on each channel, all platforms together, recorded every 15 minutes by the Mac.'; }
    else { const h = histTotals(ch); series = PL.map((p) => ({ name: p, cls: PC[p], pts: h.map((x) => [x.t, x.by[p]]) })); $('#ov-growth-title').textContent = `${NAMES[ch]}: views over time`; $('#ov-growth-hint').textContent = 'Total views on each platform, recorded every 15 minutes by the Mac.'; }
    legend($('#ov-growth-legend'), series.map((s) => [s.cls, s.name, true]));
    lineChart(el, series, { endLabels: true, xticks: timeTicks, xname: (t) => when(new Date(t).toISOString()), aria: 'Views over time', empty: 'The Mac records totals every 15 minutes; the lines appear after two readings.' });
  }

  function platformSplit() {
    legend($('#ov-split-legend'), PL.map((p) => [PC[p], p]));
    $('#ov-split').innerHTML = (state.ch === 'all' ? CHS : [state.ch]).map((c) => {
      const vs = vids(c), by = Object.fromEntries(PL.map((p) => [p, vs.reduce((s, v) => s + ((v[p] && v[p].views) || 0), 0)])), tot = PL.reduce((s, p) => s + by[p], 0);
      if (!tot) return `<div class="splitrow"><div class="head"><span><span class="dot ${CC[c]}"></span>${NAMES[c]}</span></div><p class="empty">No views yet.</p></div>`;
      return `<div class="splitrow"><div class="head"><span><span class="dot ${CC[c]}"></span>${NAMES[c]}</span><span>${fmt(tot)}</span></div>
        <div class="split">${PL.filter((p) => by[p]).map((p) => `<span class="${PC[p]}" style="width:${100 * by[p] / tot}%" data-tip="${tipId(`<b>${NAMES[c]}</b>${trow(PC[p], p, fmt(by[p]) + ` (${Math.round(100 * by[p] / tot)}%)`)}`)}"></span>`).join('')}</div>
        <div class="splitlab">${PL.map((p) => `<span><span class="dot ${PC[p]}"></span>${p} ${fmt(by[p])} · ${Math.round(100 * by[p] / tot)}%</span>`).join('')}</div></div>`;
    }).join('');
  }

  // ---------- Videos ----------
  function renderVideos() {
    let vs = vids().filter((v) => state.pl === 'all' || v[state.pl]);
    const val = (v) => state.pl === 'all' ? v.total : ((v[state.pl] && v[state.pl].views) || 0);
    vs.sort(state.vsort === 'views' ? (a, b) => val(b) - val(a) : state.vsort === 'stayed' ? (a, b) => (b.stayed ?? -1) - (a.stayed ?? -1) : (a, b) => b.published.localeCompare(a.published));
    $('#vcount').textContent = `${vs.length} video${vs.length === 1 ? '' : 's'}`;
    $('#vgrid').innerHTML = vs.map((v) => {
      const id = ytId(v), link = vlink(v);
      const chip = (p) => { const x = v[p]; if (!x) return `<span class="pc none"><span class="dot ${PC[p]}"></span>${p} –</span>`;
        const u = safe(x.url); return u ? `<a class="pc" href="${esc(u)}" target="_blank" rel="noopener" title="Open on ${p}"><span class="dot ${PC[p]}"></span>${p} ${fmt(x.views)} <span class="arrow">↗</span></a>` : `<span class="pc"><span class="dot ${PC[p]}"></span>${p} ${fmt(x.views)}</span>`; };
      return `<article class="vcard"><a class="vthumb" ${link ? `href="${esc(link)}" target="_blank" rel="noopener"` : ''} aria-label="Watch ${esc(v.title)}"><span class="ph">${esc(noEmoji(v.title))}</span>${thumb(id)}
          <span class="chtag"><span class="dot ${CC[v.channel]}"></span>${NAMES[v.channel]}</span>${v.lengthS ? `<span class="len">${mmss(v.lengthS)}</span>` : ''}</a>
        <div class="vbody"><h3 class="vtitle">${esc(v.title)}${v.paid ? '<span class="tag">paid views</span>' : ''}</h3>
          <div class="vmeta">${esc(when(v.published))} · ${ago(v.published)}</div>
          <div class="vtotal"><strong>${fmt(val(v))}</strong><span>${state.pl === 'all' ? 'views, all platforms' : state.pl + ' views'}</span></div>
          <div class="split" aria-hidden="true">${PL.filter((p) => v[p] && v[p].views).map((p) => `<span class="${PC[p]}" style="width:${100 * v[p].views / (v.total || 1)}%"></span>`).join('')}</div>
          <div class="vstats">${v.stayed != null ? `<span>Stayed <b>${Math.round(v.stayed)}%</b></span>` : ''}${v.watched ? `<span>Watched <b>${mmss(v.watched)}</b></span>` : ''}${v.YouTube && v.YouTube.likes ? `<span>Likes <b>${fmt(v.YouTube.likes + ((v.TikTok && v.TikTok.likes) || 0))}</b></span>` : ''}</div>
          <div class="pcs">${PL.map(chip).join('')}</div></div></article>`;
    }).join('') || '<p class="empty">No videos match.</p>';
    $('#vtable').innerHTML = `<table><thead><tr><th>Video</th><th>Posted</th>${PL.map((p) => `<th class="n">${p}</th>`).join('')}<th class="n">Total</th><th class="n">Stayed</th><th class="n">Watched</th><th class="n">Length</th></tr></thead><tbody>${vs.map((v) => `<tr><td class="t"><span class="dot ${CC[v.channel]}"></span> ${esc(v.title)}</td><td>${esc(when(v.published))}</td>${PL.map((p) => `<td class="n">${v[p] ? fmt(v[p].views) : '–'}</td>`).join('')}<td class="n"><b>${fmt(v.total)}</b></td><td class="n">${v.stayed != null ? Math.round(v.stayed) + '%' : '–'}</td><td class="n">${mmss(v.watched)}</td><td class="n">${mmss(v.lengthS)}</td></tr>`).join('')}</tbody></table>`;
  }

  // ---------- Analytics ----------
  function renderAnalytics() {
    $$('.plat-legend').forEach((e) => legend(e, PL.map((p) => [PC[p], p])));
    $$('.ch-legend').forEach((e) => legend(e, (state.ch === 'all' ? CHS : [state.ch]).map((c) => [CC[c], NAMES[c]])));
    const vs = vids(), org = vs.filter((v) => !v.paid);
    findings(vs);
    // ranked views
    const rank = [...org].sort((a, b) => b.total - a.total);
    hbars($('#an-rank'), rank.map((v) => ({ label: noEmoji(v.title), ch: CC[v.channel], value: v.total, parts: PL.map((p) => [PC[p], (v[p] && v[p].views) || 0]), tip: videoTip(v) })), { aria: 'Views per video, ranked', empty: 'No videos yet.' });
    $('#an-rank-t').innerHTML = `<summary>Show as a table</summary><div class="scroll"><table><thead><tr><th>Video</th>${PL.map((p) => `<th class="n">${p}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>${rank.map((v) => `<tr><td class="t">${esc(v.title)}</td>${PL.map((p) => `<td class="n">${v[p] ? fmt(v[p].views) : '–'}</td>`).join('')}<td class="n"><b>${fmt(v.total)}</b></td></tr>`).join('')}</tbody></table></div>`;
    // platform share
    const sh = [...org].filter((v) => v.total >= 50).sort((a, b) => b.published.localeCompare(a.published));
    hbars($('#an-share'), sh.map((v) => { const top = PL.filter((p) => v[p]).sort((x, y) => (v[y].views || 0) - (v[x].views || 0))[0];
      return { label: noEmoji(v.title), ch: CC[v.channel], value: 100, valueLabel: `${{ YouTube: 'YT', TikTok: 'TT', Instagram: 'IG' }[top]} ${Math.round(100 * (v[top].views || 0) / v.total)}%`, parts: PL.map((p) => [PC[p], 100 * ((v[p] && v[p].views) || 0) / v.total]),
        tip: `<b>${esc(v.title)}</b>${PL.filter((p) => v[p]).map((p) => trow(PC[p], p, `${Math.round(100 * (v[p].views || 0) / v.total)}% · ${fmt(v[p].views)}`)).join('')}` }; }),
      { max: 100, valW: 64, aria: 'Platform share of each video', empty: 'No video has 50 views yet.' });
    // early hours
    const curves = state.a.curves || {}, early = [];
    for (const v of org) { const c = curves[v.channel + ':' + v.key]; if (!c) continue; const pts = c.filter((p) => p[1] != null && p[0] <= 48).map((p) => [p[0], p[1]]); if (pts.length >= 2) early.push({ v, pts: [[0, 0], ...pts] }); }
    early.sort((a, b) => b.pts[b.pts.length - 1][1] - a.pts[a.pts.length - 1][1]);
    legend($('#an-early-legend'), [...new Set(early.map((e) => e.v.channel))].map((c) => [CC[c], NAMES[c], true]));
    lineChart($('#an-early'), early.map((e, i) => ({ name: e.v.title, label: i < 3 ? noEmoji(e.v.title) : false, cls: CC[e.v.channel], pts: e.pts, w: i < 3 ? 2.2 : 1.4, faint: i >= 3 })),
      { x0: 0, x1: Math.min(48, Math.max(6, ...early.flatMap((e) => e.pts.map((p) => p[0])))), endLabels: true, endDots: false, mode: 'nearest', xname: (h) => `${h < 1 ? Math.round(h * 60) + ' min' : h.toFixed(1) + ' h'} after posting`,
        xticks: (a, b) => [0, 6, 12, 24, 36, 48].filter((h) => h <= b).map((h) => [h, h + 'h']), aria: 'YouTube views in the first 48 hours',
        empty: 'Hour-by-hour views are recorded for each new video from Dec 15; the lines fill in over its first two days.' });
    // stayed to watch
    const st = vs.filter((v) => v.stayed != null).sort((a, b) => b.stayed - a.stayed);
    hbars($('#an-stayed'), st.map((v) => ({ label: noEmoji(v.title), ch: CC[v.channel], value: v.stayed, valueLabel: Math.round(v.stayed) + '%', parts: [[CC[v.channel], v.stayed]], tip: `<b>${esc(v.title)}</b>${trow(CC[v.channel], 'Stayed to watch', Math.round(v.stayed) + '%')}${trow('yt', 'YouTube views', fmt(v.YouTube.views))}` })),
      { max: 100, ref: GOOD, refLabel: `${GOOD}%`, aria: 'Stayed to watch per video', empty: 'YouTube Studio numbers have not been read yet.' });
    // average view duration against length
    const av = vs.filter((v) => v.watched && v.lengthS).map((v) => ({ v, pct: 100 * v.watched / v.lengthS })).sort((a, b) => b.pct - a.pct);
    const amax = Math.max(1, ...av.map((x) => Math.max(x.v.lengthS, x.v.watched)));
    hbars($('#an-avd'), av.map(({ v, pct }) => ({ label: noEmoji(v.title), ch: CC[v.channel], value: v.watched, length: v.lengthS, valueLabel: `${Math.round(pct)}%`, parts: [[CC[v.channel], v.watched]],
      tip: `<b>${esc(v.title)}</b>${trow(CC[v.channel], 'Average view', mmss(v.watched))}${trow('', 'Length', mmss(v.lengthS))}${trow('', 'Watched', Math.round(pct) + '%')}` })),
      { max: amax, track: (r) => r.length, valW: 48, aria: 'Average view duration against length', empty: 'No video has both a length and a YouTube average view yet.' });
    lengthScatter(org); perDay(vs);
  }

  function lengthScatter(org) {
    const el = $('#an-len'), pts = org.filter((v) => v.lengthS && v.total > 0);
    if (pts.length < 2) return emptyChart(el, 'Lengths come from TikTok Studio; not enough videos have one yet.');
    const W = width(el), H = W < 500 ? 240 : 280, L = 46, R = 16, T = 12, B = 34;
    const xmax = Math.max(...pts.map((v) => v.lengthS), 70), xst = xmax <= 150 ? 30 : xmax <= 360 ? 60 : 120, xm = { max: Math.ceil(xmax / xst) * xst, ticks: Array.from({ length: Math.ceil(xmax / xst) + 1 }, (_, i) => i * xst) }, ym = nice(Math.max(...pts.map((v) => v.total)));
    const X = (s) => L + (W - L - R) * s / xm.max, Y = (v) => T + (H - T - B) * (1 - v / ym.max);
    let g = '';
    for (const v of ym.ticks) g += `<line class="gl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${short(v)}</text>`;
    for (const s of xm.ticks) g += `<text x="${X(s)}" y="${H - 14}" text-anchor="middle">${mmss(s)}</text>`;
    g += `<line class="base" x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}"/><line class="ref" x1="${X(60)}" x2="${X(60)}" y1="${T}" y2="${Y(0)}"/><text class="lab" x="${X(60) + 6}" y="${Y(0) - 6}">1 min</text>`;
    const top = [...pts].sort((a, b) => b.total - a.total).slice(0, 2);
    for (const v of pts) g += `<circle cx="${X(v.lengthS)}" cy="${Y(v.total)}" r="5.5" class="f-${CC[v.channel]}" stroke="var(--panel)" stroke-width="2"/><circle class="hit" cx="${X(v.lengthS)}" cy="${Y(v.total)}" r="13" data-tip="${tipId(videoTip(v, trow('', 'Length', mmss(v.lengthS))))}"/>`;
    for (const v of top) { const x = X(v.lengthS), right = x < W * .6; g += `<text class="lab" x="${right ? x + 10 : x - 10}" y="${Y(v.total) + 4}" text-anchor="${right ? 'start' : 'end'}">${esc(trunc(noEmoji(v.title), Math.floor(W / 16)))}</text>`; }
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Video length against views">${g}<text x="${W - R}" y="${H - 1}" text-anchor="end">length</text></svg>`;
  }

  function perDay(vs) {
    const el = $('#an-perday'), cs = state.ch === 'all' ? CHS : [state.ch];
    if (!vs.length) return emptyChart(el, 'No videos yet.');
    const first = vs.map((v) => v.day).sort()[0], days = []; for (let d = new Date(first + 'T12:00'); dkey(d) <= dkey(Date.now()); d.setDate(d.getDate() + 1)) days.push(dkey(d));
    const n = Object.fromEntries(days.map((d) => [d, Object.fromEntries(cs.map((c) => [c, vs.filter((v) => v.day === d && v.channel === c).length]))]));
    const W = width(el), H = W < 500 ? 220 : 250, L = 34, R = 10, T = 14, B = 32, ym = nice(Math.max(TARGET + 1, ...days.flatMap((d) => cs.map((c) => n[d][c]))), 4);
    const X0 = (i) => L + (W - L - R) * i / days.length, bw = (W - L - R) / days.length, Y = (v) => T + (H - T - B) * (1 - v / ym.max);
    const inner = Math.min(bw * .8, cs.length * 26), each = inner / cs.length;
    let g = '';
    for (const v of ym.ticks) g += `<line class="gl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
    days.forEach((d, i) => {
      const cx = X0(i) + bw / 2;
      cs.forEach((c, j) => { const v = n[d][c], x = cx - inner / 2 + j * each; if (v) g += `<rect x="${x + 1}" y="${Y(v)}" width="${Math.max(2, each - 2)}" height="${Y(0) - Y(v)}" rx="${Math.min(4, (each - 2) / 2)}" class="f-${CC[c]}"/>`; });
      g += `<rect class="hit" x="${X0(i)}" y="${T}" width="${bw}" height="${H - T - B}" data-tip="${tipId(`<b>${esc(tfmt(d + 'T12:00', { weekday: 'short', month: 'short', day: 'numeric' }))}</b>${cs.map((c) => trow(CC[c], NAMES[c], n[d][c] + ' video' + (n[d][c] === 1 ? '' : 's'))).join('')}`)}"/>`;
      if (days.length <= 10 || i % Math.ceil(days.length / 8) === 0) g += `<text x="${cx}" y="${H - 12}" text-anchor="middle">${esc(tfmt(d + 'T12:00', { month: 'short', day: 'numeric' }))}</text>`;
    });
    g += `<line class="base" x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}"/><line class="ref" x1="${L}" x2="${W - R}" y1="${Y(TARGET)}" y2="${Y(TARGET)}"/><text class="lab" x="${W - R}" y="${Y(TARGET) - 6}" text-anchor="end">target ${TARGET}</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Videos posted per day">${g}</svg>`;
  }

  function findings(vs) {
    const out = [], add = (lvl, html) => out.push(`<li>${S[lvl]}<span>${html}</span></li>`);
    const org = vs.filter((v) => !v.paid), name = (v) => `<b>${esc(noEmoji(v.title))}</b>`;
    const top = [...org].sort((a, b) => b.total - a.total).slice(0, 3);
    if (top.length) add('good', `Most watched without paid help: ${top.map((v) => `${name(v)} ${fmt(v.total)}`).join(', ')}.`);
    for (const c of (state.ch === 'all' ? CHS : [state.ch])) {
      const cv = vids(c), by = Object.fromEntries(PL.map((p) => [p, cv.reduce((s, v) => s + ((v[p] && v[p].views) || 0), 0)])), tot = PL.reduce((s, p) => s + by[p], 0); if (!tot) continue;
      const order = PL.filter((p) => by[p]).sort((x, y) => by[y] - by[x]);
      add('info', `${NAMES[c]}: ${order.map((p) => `${p} ${Math.round(100 * by[p] / tot)}%`).join(', ')} of views.`);
    }
    const rated = org.filter((v) => v.stayed != null && v.YouTube.views >= 100);
    const good = rated.filter((v) => v.stayed >= GOOD), weak = rated.filter((v) => v.stayed < 50);
    if (good.length) add('good', `Held people on YouTube (${GOOD}%+ stayed): ${good.map((v) => `${name(v)} ${Math.round(v.stayed)}%`).join(', ')}.`);
    if (weak.length) add('warning', `Lost people in the first second (under 50% stayed): ${weak.map((v) => `${name(v)} ${Math.round(v.stayed)}%`).join(', ')}. The opening picture is the fix.`);
    const lk = org.filter((v) => v.lengthS && v.hours > 6), sh = lk.filter((v) => v.lengthS <= 50), lg = lk.filter((v) => v.lengthS > 60);
    if (sh.length >= 2 && lg.length >= 2) add('info', `Length: 50 seconds or less, median ${fmt(median(sh.map((v) => v.total)))} views a video (${sh.length} videos); over a minute, median ${fmt(median(lg.map((v) => v.total)))} (${lg.length}). Over a minute is what TikTok pays for.`);
    const fresh = org.filter((v) => v.hours <= 24 && v.hours >= 1).sort((a, b) => b.total / b.hours - a.total / a.hours)[0];
    if (fresh) add('good', `Fastest in the last day: ${name(fresh)}, ${fmt(fresh.total / fresh.hours)} views an hour.`);
    const days = [...new Set(vs.map((v) => v.day))].sort().slice(-7), cs = state.ch === 'all' ? CHS : [state.ch];
    const pcs = cs.filter((c) => target(c) === TARGET);   // the pace is for the four-a-day channels (the kids channel posts once a day)
    if (days.length >= 2 && pcs.length) { const per = vs.filter((v) => days.includes(v.day) && pcs.includes(v.channel)).length / days.length / pcs.length; add(per >= TARGET ? 'good' : 'warning', `Pace: ${per.toFixed(1)} new videos a day per channel over the last ${days.length} posting days, against a target of ${TARGET}.`); }
    for (const v of vs.filter((x) => x.paid)) add('warning', `${name(v)}: ${esc(v.note)}. Left out of the rankings and medians.`);
    if (state.ch === 'all') { const ma = median(vids('turnsout').filter((v) => !v.paid).map((v) => v.total)), mb = median(vids('obh').filter((v) => !v.paid).map((v) => v.total)); if (ma != null && mb != null) add('info', `Typical video: Turns Out ${fmt(ma)} views, Okay But How ${fmt(mb)}.`); }
    $('#an-findings').innerHTML = out.join('') || '<li class="empty">Not enough numbers yet.</li>';
  }

  // ---------- Coming soon ----------
  function renderSoon() {
    $('#soon-key').innerHTML = ['Public', 'Scheduled', 'Planned', 'To be made', 'Overdue', 'Posting', 'Held', 'Missed'].map((s) => `<span>${sChip(s)}${STATUS[s][1]}</span>`).join('');
    const t = dkey(Date.now()), tm = dkey(Date.now() + 864e5), cs = state.ch === 'all' ? CHS : [state.ch];
    const slotHtml = (s) => {
      const tbm = s.rows.every((r) => r.status === 'To be made'), past = new Date(s.when) < Date.now();
      return `<li class="slot${past ? ' past' : ''}"><time datetime="${esc(s.when)}">${esc(hm(s.when))}</time><div><div class="st${tbm ? ' tbm' : ''}">${tbm ? 'Open slot: no video yet' : esc(s.title)}</div>
        <div class="sts">${s.rows.map((r) => { const es = effStatus(r), u = safe(r.url), inner = `${sChip(es)}<span class="pl">${r.platform}</span> ${STATUS[es] ? STATUS[es][1] : esc(es)}`;
          return u ? `<a class="chip" href="${esc(u)}" target="_blank" rel="noopener">${inner} ↗</a>` : `<span class="chip">${inner}</span>`; }).join('')}</div></div></li>`;
    };
    $('#soon-cols').innerHTML = cs.map((c) => {
      const sl = slotsOf(sched(c)), later = sl.filter((s) => s.day > tm);
      const day = (k) => { const x = sl.filter((s) => s.day === k); return `<div class="daycol"><h3>${dayName(k)}<small>${esc(tfmt(k + 'T12:00', { weekday: 'short', month: 'short', day: 'numeric' }))} · ${x.filter((s) => !s.rows.every((r) => r.status === 'To be made')).length} of ${target(c)} slot${target(c) === 1 ? '' : 's'} filled</small></h3>${x.length ? `<ol class="slots">${x.map(slotHtml).join('')}</ol>` : '<p class="empty">Nothing scheduled.</p>'}</div>`; };
      const ld = [...new Set(later.map((s) => s.day))];
      return `<section class="card chcard ${CC[c]}"><div class="chtop"><h2 class="chname"><span class="dot ${CC[c]}"></span>${NAMES[c]}</h2></div><div class="days">${day(t)}${day(tm)}
        ${ld.length ? `<details class="tv"><summary>Later: ${later.filter((s) => !s.rows.every((r) => r.status === 'To be made')).length} videos planned, ${later.filter((s) => s.rows.every((r) => r.status === 'To be made')).length} open slots</summary><div class="days" style="margin-top:12px">${ld.map((k) => `<div class="daycol"><h3>${esc(tfmt(k + 'T12:00', { weekday: 'long', month: 'short', day: 'numeric' }))}</h3><ol class="slots">${later.filter((s) => s.day === k).map(slotHtml).join('')}</ol></div>`).join('')}</div></details>` : ''}</div></section>`;
    }).join('');
    const open = cs.flatMap((c) => slotsOf(sched(c)).filter((s) => s.rows.every((r) => r.status === 'To be made') && new Date(s.when) > Date.now()).map((s) => ({ ...s, c })));
    const odays = [...new Set(open.map((s) => s.day))];
    $('#soon-prod').innerHTML = `<div><h3 style="font:600 17px var(--display);margin-bottom:8px">Open slots to fill (${open.length})</h3>${open.length ? `<ul class="openlist">${odays.map((k) => `<li><b>${esc(tfmt(k + 'T12:00', { weekday: 'short', month: 'short', day: 'numeric' }))}</b><span>${open.filter((s) => s.day === k).map((s) => `<span class="chip">${sChip('To be made')}<span class="dot ${CC[s.c]}"></span>${esc(hm(s.when))}${state.ch === 'all' ? ' ' + NAMES[s.c] : ''}</span>`).join('')}</span></li>`).join('')}</ul>` : '<p class="empty">Every upcoming slot has a video.</p>'}</div>`;
  }

  // ---------- Notes ----------
  function renderNotes() {
    const rs = [...((state.d && state.d.retro) || [])].reverse().filter((r) => state.noteKind === 'all' || r.kind === state.noteKind);
    let last = '', html = '';
    for (const r of rs) {
      if (r.date !== last) { html += `<li class="daylab">${esc(tfmt(r.date + 'T12:00', { weekday: 'long', month: 'long', day: 'numeric' }))}</li>`; last = r.date; }
      html += `<li class="${esc((r.kind || '').toLowerCase())}"><div class="meta"><span>${esc(r.kind)}</span></div><div>${esc(r.text)}</div>${r.evidence ? `<div class="ev">Evidence: ${esc(r.evidence)}</div>` : ''}</li>`;
    }
    if (state.ch === 'obh') html = `<li class="empty">The retrospective notes published here are Turns Out's. Okay But How's are not published yet.</li>`;
    $('#notes-list').innerHTML = html || `<li class="empty">${state.d ? 'No notes of this kind yet.' : 'The notes could not be loaded. Press Refresh.'}</li>`;
  }

  // ---------- Links ----------
  // every channel's public profile, and under it the creator-side page (which needs that channel's login); nothing private
  const STUDIO = { YouTube: (c) => `https://studio.youtube.com/channel/${YTID[c]}`, TikTok: () => 'https://www.tiktok.com/tiktokstudio' };
  function renderLinks() {
    const btn = (cls, ico, title, sub, url) => `<a class="lbtn ${cls}" href="${esc(url)}" target="_blank" rel="noopener"><span class="ico">${ico}</span><span class="pl"><b>${esc(title)}</b><small>${esc(sub)}</small></span><span class="arrow" aria-hidden="true">↗</span></a>`;
    const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    const groups = CHS.map((c) => `<section class="card chcard ${CC[c]} lgroup"><div class="chtop"><h2 class="chname"><span class="dot ${CC[c]}"></span>${NAMES[c]}</h2>${PLS[c] ? '<p class="angle">YouTube only · made for kids</p>' : ''}</div>
      <div class="lgrid">${plOf(c).map((pl) => `<div class="lcol">${btn(PC[pl], ICON[pl], pl, HANDLE[c][pl], LINKS[c][pl])}${STUDIO[pl] ? btn('studio', LOCK, pl === 'YouTube' ? 'YouTube Studio' : 'TikTok Studio', "Needs that channel's login", STUDIO[pl](c)) : `<p class="lnote">Instagram has no separate studio page: the profile above is the place, signed in as the channel.</p>`}</div>`).join('')}</div></section>`);
    const other = `<section class="card lgroup"><div class="chtop"><h2 class="chname">Other</h2></div><div class="lgrid">
      <div class="lcol">${btn('other', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9l-4 3 4 3M16 9l4 3-4 3M14 5l-4 14"/></svg>', "This tracker's code", 'github.com/kaustin923/turns-out-dashboard', 'https://github.com/kaustin923/turns-out-dashboard')}</div>
      <div class="lcol">${btn('other', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/></svg>', "Okay But How's older film page", 'kaustin923.github.io/okay-but-how-dashboard', 'https://kaustin923.github.io/okay-but-how-dashboard/')}</div></div></section>`;
    $('#links-list').innerHTML = groups.join('') + other;
  }

  // ---------- routing ----------
  const RENDER = { overview: renderOverview, videos: renderVideos, analytics: renderAnalytics, soon: renderSoon, notes: renderNotes, links: renderLinks };
  function parseHash() {
    const h = decodeURIComponent(location.hash.slice(1)), [a, b] = h.split('/');
    if (CHS.includes(a)) return { tab: 'overview', ch: a };
    if (a === 'next' || a === 'schedule') return { tab: 'soon', ch: b };
    if (TABS[a]) return { tab: a, ch: b };
    return null;
  }
  function apply() {
    $$('.tabs a').forEach((a) => a.toggleAttribute('aria-current', false) || (a.dataset.tab === state.tab && a.setAttribute('aria-current', 'page')));
    $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== state.tab; });
    // on a phone the tab strip scrolls sideways: keep the current tab in view (Links is the sixth)
    const cur = $('.tabs a[aria-current]'); if (cur && cur.parentElement.scrollWidth > cur.parentElement.clientWidth) cur.parentElement.scrollLeft = cur.offsetLeft - (cur.parentElement.clientWidth - cur.offsetWidth) / 2;
    $$('#chseg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ch === state.ch)));
    $('#page-title').textContent = TABS[state.tab] + (state.ch === 'all' ? '' : ` · ${NAMES[state.ch]}`);
    document.title = `${TABS[state.tab]} · Channel Desk`;
    const want = '#' + state.tab + (state.ch === 'all' ? '' : '/' + state.ch);
    if (location.hash !== want) history.replaceState(null, '', want);
    try { localStorage.setItem('desk', JSON.stringify({ tab: state.tab, ch: state.ch, vsort: state.vsort })); } catch (e) { /* no storage */ }
    draw();
  }
  function draw() { if (!state.a) return; tips = []; hideTip(); try { RENDER[state.tab](); } catch (e) { console.error(e); $('#feedback').hidden = false; $('#feedback').textContent = 'Part of this tab could not be drawn: ' + e.message; } }
  addEventListener('hashchange', () => { const p = parseHash(); if (!p) return; const moved = p.tab !== state.tab; state.tab = p.tab; if (p.ch === 'all' || CHS.includes(p.ch)) state.ch = p.ch; apply(); if (moved) scrollTo(0, 0); });
  $$('#chseg button').forEach((b) => b.addEventListener('click', () => { state.ch = b.dataset.ch; apply(); }));
  $$('#plseg button').forEach((b) => b.addEventListener('click', () => { state.pl = b.dataset.pl; $$('#plseg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); }));
  $$('#noteseg button').forEach((b) => b.addEventListener('click', () => { state.noteKind = b.dataset.k; $$('#noteseg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); }));
  $('#vsort').value = state.vsort; $('#vsort').addEventListener('change', (e) => { state.vsort = e.target.value; apply(); });
  let rz, lastW = innerWidth; addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rz); rz = setTimeout(draw, 150); });

  async function refresh(manual) {
    const btn = $('#refresh'), lab = btn.querySelector('.label'), fb = $('#feedback'); btn.disabled = true; lab.textContent = 'Refreshing…';
    const [a, d, f1, f2, f3] = await Promise.all([file('main', 'analytics.json'), file('main', 'data.json'), file('live-data', 'youtube.json'), file('live-data', 'youtube-obh.json'), file('live-data', 'youtube-kids.json')]);
    if (a) {
      state.a = prepare(a, [f1, f2, f3]); if (d) state.d = d;
      $('#freshness').textContent = `Numbers from the Mac ${ago(state.a.generatedAt)} · YouTube feed ${ago(state.a.feedCheckedAt)} · refreshes itself every 5 minutes`;
      fb.hidden = !manual; fb.textContent = manual ? `Updated ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : '';
      draw();
    } else { fb.hidden = false; fb.textContent = 'Could not reach GitHub. Check the connection and press Refresh again.'; if (!state.a) $$('[data-panel]:not([hidden]) .chart, #ov-tiles').forEach((e) => { e.innerHTML = '<p class="empty">No data yet.</p>'; }); }
    btn.disabled = false; lab.textContent = 'Refresh';
  }
  $('#refresh').addEventListener('click', () => refresh(true));
  const p0 = parseHash(); if (p0) { state.tab = p0.tab; if (p0.ch === 'all' || CHS.includes(p0.ch)) state.ch = p0.ch; }
  apply(); refresh(false);
  setInterval(() => { if (document.visibilityState === 'visible') refresh(false); }, 5 * 60 * 1000);
})();
