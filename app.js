// app.js: Channel Desk, one page with six tabs (#overview, #videos, #analytics, #soon, #notes, #links), each optionally followed
// by a channel (#videos/obh, #videos/kids). Data: analytics.json and data.json (main, written by the Mac every 15 minutes) and the
// public YouTube feeds (youtube.json, youtube-obh.json and youtube-kids.json on live-data, written by GitHub every 15 minutes).
// Charts are plain SVG drawn here; every number and finding is worked out in the page. No AI anywhere.
(() => {
  const REPO = 'kaustin923/turns-out-dashboard', TARGET = 4, GOOD = 60;
  const PL = ['YouTube', 'TikTok', 'Instagram'], PC = { YouTube: 'yt', TikTok: 'tt', Instagram: 'ig' };
  const CHS = ['turnsout', 'obh', 'kids'], CC = { turnsout: 'to', obh: 'obh', kids: 'dih' }, NAMES = { turnsout: 'Turns Out', obh: 'Okay But How', kids: 'Do I Have To?' };
  // every channel is on all three platforms (Do I Have To? joined TikTok and Instagram on Dec 15) and posts four new videos a day (Kyle, Dec 16)
  const PLS = {}, plOf = (c) => PLS[c] || PL, TGT = {}, target = (c) => TGT[c] ?? TARGET;
  const YTID = { turnsout: 'UCtmU7HMr2vINZPzE5QyMZ7A', obh: 'UCLbwaCjAvlOVcYvRpicZuLQ', kids: 'UCuUhv997_4jSoWG_B3H9Pdw' };
  const HANDLE = { turnsout: { YouTube: '@turnsoutminute', TikTok: '@turnsoutminute', Instagram: '@turnsoutminute' },
    obh: { YouTube: '@okaybuthowstudio', TikTok: '@okay.but.how8', Instagram: '@okaybuthowstudio' }, kids: { YouTube: '@doihavetoshow', TikTok: '@do.i.have.to35', Instagram: '@doihavetoshow' } };
  const LINKS = { turnsout: { YouTube: 'https://www.youtube.com/@turnsoutminute', TikTok: 'https://www.tiktok.com/@turnsoutminute', Instagram: 'https://www.instagram.com/turnsoutminute/' },
    obh: { YouTube: 'https://www.youtube.com/@okaybuthowstudio', TikTok: 'https://www.tiktok.com/@okay.but.how8', Instagram: 'https://www.instagram.com/okaybuthowstudio/' },
    kids: { YouTube: 'https://www.youtube.com/@doihavetoshow', TikTok: 'https://www.tiktok.com/@do.i.have.to35', Instagram: 'https://www.instagram.com/doihavetoshow/' } };
  // Facebook Pages (made Dec 16): shown as a fourth account on each channel; no numbers are collected from Facebook yet
  const FB = { turnsout: { handle: 'Turns Out', url: 'https://www.facebook.com/profile.php?id=61597449969803', note: 'Page set up' },
    obh: { handle: '@okaybuthowstudio', url: 'https://www.facebook.com/okaybuthowstudio', note: 'Page set up' },
    kids: { handle: '@doihavetoshow', url: 'https://www.facebook.com/doihavetoshow', note: 'Instagram linked' } };
  const TABS = { overview: 'Overview', videos: 'Videos', analytics: 'Analytics', soon: 'Coming soon', notes: 'Notes', links: 'Links' };
  const ICON = {
    Facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.6 21v-7.8h2.6l.4-3.1h-3V8.2c0-.9.3-1.5 1.6-1.5h1.6V3.9A20 20 0 0 0 14.5 3.8c-2.3 0-3.9 1.4-3.9 4v2.3H8v3.1h2.6V21z"/></svg>',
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

  const state = { a: null, d: null, tab: 'overview', ch: 'all', noteKind: 'all', an: null, vq: null, vid: null, focus: null };
  try { const s = JSON.parse(localStorage.getItem('desk') || '{}'); if (TABS[s.tab]) state.tab = s.tab; if (s.ch === 'all' || CHS.includes(s.ch)) state.ch = s.ch; } catch (e) { /* no storage */ }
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
    // the target counts new videos only: a slot with no YouTube row is a repost or a late cross-post (a TikTok second chance, last night's video reaching the other platforms), not one of the day's four
    return { posted, planned, open, target: cs.reduce((s, c) => s + Math.max(target(c), slotsOf(sched(c).filter((r) => r.day === t)).filter((sl) => sl.rows.some((r) => r.platform === 'YouTube')).length), 0) };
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
    const raw = max / n, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p, step = Math.max(1, (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p);   // counts: never a half step (a 0-2 axis read 0, 0, 1, 1, 2)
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
    const over = labels.length ? labels[labels.length - 1].y + 16 - H : 0; if (over > 0) for (const l of labels) l.y = Math.max(T + 10, l.y - over);   // equal end values (three platforms at 0) pushed the last labels below the chart
    for (const l of labels) g += `<text class="lab" x="${l.x + 9}" y="${l.y - 1}">${esc(trunc(l.text, Math.floor(R / 7)))}</text><text x="${l.x + 9}" y="${l.y + 13}">${fmt(l.val)}</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(o.aria || 'Line chart')}">${g}<line class="xh" y1="${T}" y2="${Y(0)}" x1="0" x2="0" visibility="hidden"/><g class="hl"></g><rect class="hit xhover" x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"/></svg>`;
    const svg = el.querySelector('svg'), xh = svg.querySelector('.xh'), hl = svg.querySelector('.hl'), hit = svg.querySelector('.hit');
    hit.addEventListener('pointermove', (e) => {
      const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width, py = (e.clientY - r.top) * H / r.height;
      if (o.mode === 'nearest') {
        let best = null; for (const s of series) for (const p of s.pts) { const dx = X(p[0]) - px, dy = Y(p[1]) - py, dd = dx * dx + dy * dy; if (!best || dd < best.dd) best = { s, p, dd }; }
        if (!best) return; picked = best.s; hit.style.cursor = best.s.href ? 'pointer' : ''; xh.setAttribute('visibility', 'hidden');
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
    let picked = null; hit.addEventListener('click', () => { if (picked && picked.href) location.hash = picked.href.slice(1); });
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
      const hit = `<rect class="hit" x="0" y="${y0}" width="${W}" height="${rowH}" data-tip="${tipId(r.tip)}"/>`;
      g += r.href ? `<a href="${esc(r.href)}" aria-label="${esc(r.label)}">${hit}</a>` : hit;
    });
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(o.aria || 'Bar chart')}">${g}</svg>`;
  }

  const videoTip = (v, extra = '') => `<b>${esc(v.title)}</b><div style="color:var(--muted)">${NAMES[v.channel]} · ${esc(when(v.published))}</div>${PL.filter((p) => v[p]).map((p) => trow(PC[p], p, fmt(v[p].views))).join('')}${trow('', 'Total', fmt(v.total))}${extra}`;

  // ---------- shared numbers ----------
  const scopeChs = (ch = state.ch) => (ch === 'all' ? CHS : [ch]);
  const plsFor = (ch = state.ch) => (ch === 'all' ? PL : plOf(ch));
  const likesOf = (v, p) => p ? ((v[p] && v[p].likes) || 0) : PL.reduce((s, q) => s + ((v[q] && v[q].likes) || 0), 0);
  const likeViews = (v) => PL.filter((p) => v[p] && v[p].likes != null).reduce((s, p) => s + (v[p].views || 0), 0);   // views on the platforms that report likes
  const likeRate = (v) => { const lv = likeViews(v); return lv >= 50 ? 1000 * likesOf(v) / lv : null; };
  const vhref = (v) => `#video/${encodeURIComponent(v.channel)}/${encodeURIComponent(v.key)}`;
  const chPath = (ch = state.ch) => ch;   // channel segment of a drill-down address ("all" for every channel)
  const qstr = (q) => Object.entries(q).map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%2C/g, ',')}`).join('&');
  const link = (tab, q = {}, ch = state.ch) => `#${tab}/${chPath(ch)}${Object.keys(q).length ? '?' + qstr(q) : ''}`;
  const todayKey = () => dkey(Date.now());
  const addDays = (k, n) => { const d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return dkey(d); };
  const wkey = (k) => { const d = new Date(k + 'T12:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dkey(d); };   // the Monday of that week
  const dlabel = (k) => tfmt(k + 'T12:00', { month: 'short', day: 'numeric' });

  // gains per day from the daily readings (first and last reading of each local day), counted per channel so a channel that
  // starts later never inflates a day; metric is views, likes or followers
  function dayGains(metric, cs = scopeChs(), pls = plsFor()) {
    const rows = state.a.daily || [], out = [];
    rows.forEach((e, i) => {
      const prev = rows[i - 1], by = {}; let any = false, partial = false;
      for (const p of pls) by[p] = null;
      for (const c of cs) {
        const last = ((e.last || {})[c] || {})[metric]; let base = prev && ((prev.last || {})[c] || {})[metric];
        if (!last) continue;
        if (!base) { base = ((e.first || {})[c] || {})[metric]; if (!prev) partial = true; }   // a channel that starts later begins at its first reading
        if (!base) continue;
        for (const p of pls) if (last[p] != null && base[p] != null) { by[p] = (by[p] || 0) + (last[p] - base[p]); any = true; }
      }
      if (any) out.push({ key: e.day, by, total: pls.reduce((s, p) => s + Math.max(0, by[p] || 0), 0), partial, from: partial ? e.firstT : null });
    });
    return out;
  }
  // readings over time, summed over the channels in scope: [{t, by:{platform: value}}] for views, likes or followers
  function series(metric, cs = scopeChs(), pls = plsFor()) {
    return (state.a.history || []).map((h) => {
      const by = {}; let any = false;
      for (const p of pls) { let s = null; for (const c of cs) { const x = (((h[c] || {})[metric]) || {})[p]; if (x != null) { s = (s || 0) + x; any = true; } } by[p] = s; }
      return any ? { t: +new Date(h.t), by } : null;
    }).filter(Boolean).sort((a, b) => a.t - b.t);
  }
  // change since midnight, from the readings; null when there is no reading from before midnight
  function sinceMidnight(metric, cs = scopeChs(), pls = plsFor()) {
    const mid = new Date(); mid.setHours(0, 0, 0, 0);
    let tot = null;
    for (const c of cs) {
      const h = series(metric, [c], pls); const before = h.filter((x) => x.t <= +mid).pop(), last = h[h.length - 1];
      if (!before || !last) continue;
      for (const p of pls) if (last.by[p] != null && before.by[p] != null) tot = (tot || 0) + last.by[p] - before.by[p];
    }
    return tot;
  }
  function hourGains(metric) {   // today, per hour
    const cs = scopeChs(), pls = plsFor(), mid = new Date(); mid.setHours(0, 0, 0, 0);
    const out = [];
    for (let hr = 0; hr <= new Date().getHours(); hr++) {
      const t0 = +mid + hr * 3.6e6, t1 = t0 + 3.6e6, by = {}; let any = false;
      for (const p of pls) by[p] = null;
      for (const c of cs) {
        const h = series(metric, [c], pls), a = h.filter((x) => x.t <= t0).pop(), b = h.filter((x) => x.t <= t1).pop();
        if (!a || !b || b.t <= t0) continue;
        for (const p of pls) if (a.by[p] != null && b.by[p] != null) { by[p] = (by[p] || 0) + b.by[p] - a.by[p]; any = true; }
      }
      out.push({ key: String(hr), label: tfmt(t0, { hour: 'numeric' }), by, total: any ? pls.reduce((s, p) => s + Math.max(0, by[p] || 0), 0) : 0 });
    }
    return out;
  }
  const followersNow = (ch = state.ch) => { const by = {}; for (const p of PL) { const xs = scopeChs(ch).map((c) => (chan(c).followers || {})[p]).filter((x) => x != null); by[p] = xs.length ? xs.reduce((a, b) => a + b, 0) : null; } return by; };

  // vertical bars over periods: rows [{label, by:{p: v}, total, tip}], stacked by platform (or one colour)
  function vbars(el, rows, o = {}) {
    if (!rows.length || rows.every((r) => !r.total)) return emptyChart(el, o.empty || 'No data yet.');
    const W = width(el), H = o.h || (W < 500 ? 200 : 230), L = 42, R = 10, T = 16, B = 30;
    let ym = nice(Math.max(...rows.map((r) => r.total), o.ref || 0) || 1, 4); if (o.int && ym.step % 1) { const st = Math.ceil(ym.step), top = Math.ceil(ym.max / st) * st; ym = { max: top, step: st, ticks: Array.from({ length: top / st + 1 }, (_, i) => i * st) }; }
    const bw = (W - L - R) / rows.length, inner = Math.min(bw * 0.72, 44);
    const Y = (v) => T + (H - T - B) * (1 - v / ym.max);
    let g = '';
    for (const v of ym.ticks) g += `<line class="gl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${short(v)}</text>`;
    const every = Math.ceil(rows.length / Math.max(2, Math.floor((W - L) / 64)));
    rows.forEach((r, i) => {
      const x = L + i * bw + (bw - inner) / 2; let y = Y(0);
      const parts = (o.parts || []).filter(([cls, k]) => (r.by[k] || 0) > 0);
      parts.forEach(([cls, k], j) => { const h = Y(0) - Y(r.by[k]), gap = j < parts.length - 1 ? 2 : 0; if (h - gap > 0.5) g += `<rect x="${x}" y="${y - h + gap}" width="${inner}" height="${h - gap}" rx="${Math.min(3, inner / 2)}" class="f-${cls}"${r.partial ? ' opacity=".55"' : ''}/>`; y -= h; });
      if (i % every === 0 || i === rows.length - 1) g += `<text x="${x + inner / 2}" y="${H - 10}" text-anchor="middle">${esc(r.label)}</text>`;
      g += `<rect class="hit" x="${L + i * bw}" y="${T}" width="${bw}" height="${H - T - B}" data-tip="${tipId(r.tip)}"/>`;
    });
    g += `<line class="base" x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}"/>`;
    if (o.ref) g += `<line class="ref" x1="${L}" x2="${W - R}" y1="${Y(o.ref)}" y2="${Y(o.ref)}"/><text class="lab" x="${W - R}" y="${Y(o.ref) - 6}" text-anchor="end">${esc(o.refLabel)}</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(o.aria || 'Bar chart')}">${g}</svg>`;
  }

  // ---------- Overview ----------
  const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  const sub = (label, value, href, dot) => `<a class="ksub" href="${esc(href)}"><span class="kl">${dot ? `<span class="dot ${dot}"></span>` : ''}${label}</span><span class="kv">${value}</span>${CHEV}</a>`;
  function kpis(ch) {
    const vs = vids(ch), org = vs.filter((v) => !v.paid), pls = plsFor(ch), likePls = pls;
    const views = vs.reduce((s, v) => s + v.total, 0), likes = vs.reduce((s, v) => s + likesOf(v), 0), lviews = vs.reduce((s, v) => s + likeViews(v), 0);
    const fo = followersNow(ch), foTot = pls.map((p) => fo[p]).filter((x) => x != null), pt = postsToday(ch);
    const best = [...org].sort((a, b) => b.total - a.total)[0], liked = [...org].sort((a, b) => likesOf(b) - likesOf(a))[0];
    const vToday = sinceMidnight('views', scopeChs(ch)), lToday = sinceMidnight('likes', scopeChs(ch), likePls), fToday = sinceMidnight('followers', scopeChs(ch));
    const wk = vs.filter((v) => v.day >= addDays(todayKey(), -6)).length;
    return {
      views: { label: 'Views', value: views, href: link('analytics', { r: '7d', g: 'day', f: 'views' }, ch), subs: [
        vToday != null && ['Today', '+' + fmt(vToday), link('analytics', { r: 'today', f: 'views' }, ch)],
        best && ['Best video', `${esc(trunc(noEmoji(best.title), 26))} · ${short(best.total)}`, vhref(best)],
        ...(pls.length > 1 ? pls.map((p) => [p, fmt(vs.reduce((s, v) => s + ((v[p] && v[p].views) || 0), 0)), link('analytics', { r: 'all', p, f: 'platforms', o: 'platforms' }, ch), PC[p]]) : []),
      ].filter(Boolean) },
      likes: { label: 'Likes', value: likes, href: link('videos', { sort: 'likes' }, ch), subs: [
        lToday != null && ['Today', '+' + fmt(lToday), link('analytics', { r: 'today', f: 'likes' }, ch)],
        lviews >= 50 && ['Per 1,000 views', (1000 * likes / lviews).toFixed(1), link('videos', { sort: 'likerate' }, ch)],
        liked && likesOf(liked) > 0 && ['Most liked', `${esc(trunc(noEmoji(liked.title), 26))} · ${fmt(likesOf(liked))}`, vhref(liked)],
        ...(likePls.length > 1 ? likePls.map((p) => [p, fmt(vs.reduce((s, v) => s + likesOf(v, p), 0)), link('videos', { sort: 'likes', p }, ch), PC[p]]) : []),
      ].filter(Boolean) },
      followers: { label: 'Followers', value: foTot.length ? foTot.reduce((a, b) => a + b, 0) : null, href: link('analytics', { r: 'all', f: 'followers' }, ch), subs: [
        fToday != null && ['Today', (fToday >= 0 ? '+' : '') + fmt(fToday), link('analytics', { r: 'today', f: 'followers' }, ch)],
        ...pls.filter((p) => fo[p] != null).map((p) => [p, fmt(fo[p]), link('analytics', { r: 'all', p, f: 'followers' }, ch), PC[p]]),
      ].filter(Boolean) },
      videos: { label: 'Videos', value: vs.length, href: link('videos', { sort: 'new' }, ch), subs: [
        ['Posted today', `${pt.posted} of ${pt.target}`, link('soon', {}, ch)],
        ['Last 7 days', fmt(wk), link('analytics', { r: '7d', g: 'day', f: 'posts' }, ch)],
        org.length && ['Views per video', fmt(org.reduce((s, v) => s + v.total, 0) / org.length), link('analytics', { r: 'all', o: 'videos', f: 'videos' }, ch)],
      ].filter(Boolean), pt },
    };
  }
  const openKpi = {};   // channel -> the KPI its platform rows are showing (followers until one is picked)
  function renderOverview() {
    const k = kpis(state.ch);
    const meter = (p) => `<div class="meter" aria-hidden="true">${Array.from({ length: p.target }, (_, i) => `<i class="${i < p.posted ? 'on' : i < p.posted + p.planned ? 'plan' : ''}"></i>`).join('')}</div>`;
    $('#ov-tiles').innerHTML = ['views', 'likes', 'followers', 'videos'].map((id) => { const x = k[id];
      return `<div class="tile"><a class="kmain" href="${esc(x.href)}"><span class="label">${x.label}${x.note ? `<small> · ${x.note}</small>` : ''}</span><span class="num">${fmt(x.value)}</span>${CHEV}</a>
        ${id === 'videos' ? meter(x.pt) : ''}<div class="ksubs">${x.subs.map((s) => sub(...s)).join('')}</div></div>`; }).join('');
    // channel cards: the same four KPIs, compact, each a link
    $('#ov-channels').innerHTML = scopeChs().map((c) => {
      const x = kpis(c), cc = chan(c), links = cc.links || LINKS[c], f = followersNow(c), vt = sinceMidnight('views', [c]);
      // each KPI is a switch for the three platform rows below it (Kyle, 12-16: "why would it not put the likes instead of the followers. we don't need the dropdown"): pick views, likes, followers or videos and the rows show that number per platform
      const op = openKpi[c] || 'followers', vsC = vids(c);
      const byPl = { views: (pl) => vsC.reduce((t, v) => t + ((v[pl] && v[pl].views) || 0), 0), likes: (pl) => vsC.reduce((t, v) => t + likesOf(v, pl), 0), followers: (pl) => f[pl], videos: (pl) => vsC.filter((v) => v[pl]).length };
      // Facebook's own numbers (followers, reels, reel views) follow the same switch; likes are not read from Facebook, so that one shows a dash
      const fbP = state.a.facebook && state.a.facebook.pages && state.a.facebook.pages[c], fbBy = fbP ? { views: fbP.views, followers: fbP.followers, videos: fbP.reels, likes: null } : {};
      const mini = (id, smallTxt) => `<button type="button" class="kpi" data-ch="${c}" data-k="${id}" aria-pressed="${op === id}"><b>${short(x[id].value)}</b><span>${x[id].label.toLowerCase()}${smallTxt ? `<i class="kt"> · ${smallTxt}</i>` : ''}</span></button>`;
      return `<section class="card chcard"><div class="chtop"><h2 class="chname"><span class="dot ${CC[c]}"></span>${esc(cc.name || NAMES[c])}</h2></div>
        <div class="kpis">${mini('views', vt != null ? '+' + short(vt) + ' today' : '')}${mini('likes')}${mini('followers')}${mini('videos', `${x.videos.pt.posted}/${x.videos.pt.target} today`)}</div>
        <div class="plinks">${plOf(c).map((pl) => `<a class="plink ${PC[pl]}" href="${esc(safe(links[pl]) || LINKS[c][pl])}" target="_blank" rel="noopener"><span class="ico">${ICON[pl]}</span><span class="pl"><b>${pl}</b><small>${esc(HANDLE[c][pl])}</small></span><span class="fol"><b>${fmt(byPl[op](pl))}</b>${op}</span></a>`).join('')}<a class="plink fb" href="${esc(FB[c].url)}" target="_blank" rel="noopener"><span class="ico">${ICON.Facebook}</span><span class="pl"><b>Facebook</b><small>${esc(FB[c].handle)}</small></span><span class="fol"><b>${fbP ? fmt(fbBy[op]) : 'New'}</b>${fbP ? (op === 'videos' ? 'reels' : op) : esc(FB[c].note)}</span></a></div></section>`;
    }).join('');
    $('#ov-channels').className = state.ch === 'all' ? 'grid-3' : 'grid-2';
    alerts(); hero(); growth(); platformSplit();
  }

  function alerts() {
    const out = [], add = (lvl, tag, html) => out.push(`<li>${S[lvl]}<div><span class="stag">${tag}</span>${html}</div></li>`);
    const cs = scopeChs(), vl = (v) => `<a href="${vhref(v)}"><b>${esc(noEmoji(v.title))}</b></a>`;
    for (const c of cs) for (const r of sched(c)) {
      const st = effStatus(r), nm = `<b>${esc(noEmoji(r.title))}</b> on ${r.platform} (${NAMES[c]}, ${esc(hm(r.when))})`;
      if (st === 'Posting') add('critical', 'Stuck at Posting', `${nm}: the poster started but did not confirm. Check it by hand on ${r.platform}.`);
      else if (st === 'Overdue') add('serious', 'Overdue', `${nm} is past its time and not up yet.`);
      else if (st === 'Held') add('warning', 'Held', `${nm} is held.`);
    }
    // an empty slot is not flagged here (Kyle, 12-15): filling the day is the schedule's job, not a public warning
    for (const p of ['TikTok', 'Instagram']) {
      const hrs = (v) => v[p].posted ? (Date.now() - new Date(v[p].posted)) / 3.6e6 : v.hours;   // that platform's own post time, not the first platform's
      const z = vids().filter((v) => v[p] && hrs(v) > 3 && hrs(v) < 72 && !(v[p].views > 0));
      if (z.length) add('warning', `Zero views on ${p}`, `${z.slice(0, 4).map(vl).join(', ')}: shown to nobody after 3+ hours. Check it in ${p}'s app.`);
    }
    const ys = vids().filter((v) => v.YouTube && v.hours > 2 && v.hours < 48 && (v.YouTube.views || 0) <= 2);
    if (ys.length) add('warning', 'Held back on YouTube', `${ys.slice(0, 4).map(vl).join(', ')}: almost no YouTube views after 2+ hours.`);
    const age = (Date.now() - new Date(state.a.generatedAt)) / 6e4;
    if (age > 60) add('serious', 'Stale numbers', `The Mac last published numbers ${ago(state.a.generatedAt)}. It may be asleep, or the 15-minute job stopped.`);
    $('#ov-alerts').innerHTML = out.join('') || `<li>${S.good}<div><span class="stag">All clear</span>Nothing needs attention: no stuck or overdue posts, and every recent post is being shown.</div></li>`;
  }

  function hero() {
    const pool = vids().filter((v) => !v.paid), recent = pool.filter((v) => v.hours <= 24);
    const v = [...(recent.length ? recent : pool)].sort((a, b) => b.total - a.total)[0], h = $('#ov-hero');
    if (!v) { h.innerHTML = '<span class="badge">Best video</span><h3>No videos yet</h3>'; h.href = '#videos'; return; }
    h.href = vhref(v); h.removeAttribute('target');
    h.innerHTML = `${thumb(ytId(v))}<span class="badge">${recent.length ? 'Best of the last 24 hours' : 'Most watched'}</span><h3>${esc(v.title)}</h3>
      <p><span class="dot ${CC[v.channel]}"></span> ${NAMES[v.channel]} · ${fmt(v.total)} views in ${v.hours < 48 ? Math.round(v.hours) + ' hours' : Math.round(v.hours / 24) + ' days'} · ${PL.filter((p) => v[p]).map((p) => `${p} ${fmt(v[p].views)}`).join(' · ')}</p><span class="more">Open the video's numbers ${CHEV}</span>`;
  }

  function growth() {
    const el = $('#ov-growth'), ch = state.ch;
    let ser;
    if (ch === 'all') { ser = CHS.map((c) => ({ name: NAMES[c], cls: CC[c], pts: histTotals(c).map((h) => [h.t, h.views]) })).filter((s) => s.pts.some((p) => p[1] > 0)); $('#ov-growth-title').textContent = 'Views over time'; $('#ov-growth-hint').textContent = 'Total views on each channel, all platforms together, recorded every 15 minutes by the Mac.'; }
    else { const h = histTotals(ch); ser = plOf(ch).map((p) => ({ name: p, cls: PC[p], pts: h.map((x) => [x.t, x.by[p]]) })); $('#ov-growth-title').textContent = `${NAMES[ch]}: views over time`; $('#ov-growth-hint').textContent = 'Total views on each platform, recorded every 15 minutes by the Mac.'; }
    legend($('#ov-growth-legend'), ser.map((s) => [s.cls, s.name, true]));
    lineChart(el, ser, { endLabels: true, xticks: timeTicks, xname: (t) => when(new Date(t).toISOString()), aria: 'Views over time', empty: 'The Mac records totals every 15 minutes; the lines appear after two readings.' });
  }

  function platformSplit() {
    legend($('#ov-split-legend'), plsFor().map((p) => [PC[p], p]));
    $('#ov-split').innerHTML = scopeChs().map((c) => {
      const vs = vids(c), pls = plOf(c), by = Object.fromEntries(pls.map((p) => [p, vs.reduce((s, v) => s + ((v[p] && v[p].views) || 0), 0)])), tot = pls.reduce((s, p) => s + by[p], 0);
      if (!tot) return `<div class="splitrow"><div class="head"><span><span class="dot ${CC[c]}"></span>${NAMES[c]}</span></div><p class="empty">No views yet.</p></div>`;
      return `<div class="splitrow"><div class="head"><span><span class="dot ${CC[c]}"></span>${NAMES[c]}</span><span>${fmt(tot)}</span></div>
        <div class="split">${pls.filter((p) => by[p]).map((p) => `<span class="${PC[p]}" style="width:${100 * by[p] / tot}%" data-tip="${tipId(`<b>${NAMES[c]}</b>${trow(PC[p], p, fmt(by[p]) + ` (${Math.round(100 * by[p] / tot)}%)`)}`)}"></span>`).join('')}</div>
        <div class="splitlab">${pls.map((p) => `<a href="${esc(link('analytics', { r: 'all', p, f: 'platforms', o: 'platforms' }, c))}"><span class="dot ${PC[p]}"></span>${p} ${fmt(by[p])} · ${Math.round(100 * by[p] / tot)}%</a>`).join('')}</div></div>`;
    }).join('');
  }

  // ---------- Videos ----------
  const VSORT = { new: 'Newest first', views: 'Most viewed', likes: 'Most liked', likerate: 'Likes per 1,000 views', stayed: 'Best stayed to watch' };
  function renderVideos() {
    const q = state.vq, pl = q.p || 'all';
    $$('#plseg button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.pl === pl)));
    $('#vsort').value = VSORT[q.sort] ? q.sort : 'new';
    let vs = vids().filter((v) => pl === 'all' || v[pl]);
    const val = (v) => pl === 'all' ? v.total : ((v[pl] && v[pl].views) || 0);
    const lk = (v) => likesOf(v, pl === 'all' ? null : pl);
    const cmp = { views: (a, b) => val(b) - val(a), likes: (a, b) => lk(b) - lk(a), likerate: (a, b) => (likeRate(b) ?? -1) - (likeRate(a) ?? -1), stayed: (a, b) => (b.stayed ?? -1) - (a.stayed ?? -1) }[q.sort] || ((a, b) => b.published.localeCompare(a.published));
    vs.sort(cmp);
    $('#vcount').textContent = `${vs.length} video${vs.length === 1 ? '' : 's'}`;
    $('#vgrid').innerHTML = vs.map((v) => {
      const id = ytId(v), lr = likeRate(v);
      const chip = (p) => { const x = v[p]; if (!x) return plOf(v.channel).includes(p) ? `<span class="pc none"><span class="dot ${PC[p]}"></span>${p} –</span>` : '';
        const u = safe(x.url); return u ? `<a class="pc" href="${esc(u)}" target="_blank" rel="noopener" title="Open on ${p}"><span class="dot ${PC[p]}"></span>${p} ${fmt(x.views)} <span class="arrow">↗</span></a>` : `<span class="pc"><span class="dot ${PC[p]}"></span>${p} ${fmt(x.views)}</span>`; };
      const big = q.sort === 'likes' ? [fmt(lk(v)), 'likes'] : q.sort === 'likerate' ? [lr == null ? '–' : lr.toFixed(1), 'likes per 1,000 views'] : [fmt(val(v)), pl === 'all' ? 'views, all platforms' : pl + ' views'];
      return `<article class="vcard"><a class="vthumb" href="${vhref(v)}" aria-label="Numbers for ${esc(v.title)}"><span class="ph">${esc(noEmoji(v.title))}</span>${thumb(id)}
          <span class="chtag"><span class="dot ${CC[v.channel]}"></span>${NAMES[v.channel]}</span>${v.lengthS ? `<span class="len">${mmss(v.lengthS)}</span>` : ''}</a>
        <div class="vbody"><h3 class="vtitle"><a href="${vhref(v)}">${esc(v.title)}</a>${v.paid ? '<span class="tag">paid views</span>' : ''}</h3>
          <div class="vmeta">${esc(when(v.published))} · ${ago(v.published)}</div>
          <div class="vtotal"><strong>${big[0]}</strong><span>${big[1]}</span></div>
          <div class="split" aria-hidden="true">${PL.filter((p) => v[p] && v[p].views).map((p) => `<span class="${PC[p]}" style="width:${100 * v[p].views / (v.total || 1)}%"></span>`).join('')}</div>
          <div class="vstats">${q.sort === 'likes' || q.sort === 'likerate' ? `<span>Views <b>${fmt(v.total)}</b></span>` : `<span>Likes <b>${fmt(likesOf(v))}</b></span>`}${v.stayed != null ? `<span>Stayed <b>${Math.round(v.stayed)}%</b></span>` : ''}${v.watched ? `<span>Watched <b>${mmss(v.watched)}</b></span>` : ''}</div>
          <div class="pcs">${PL.map(chip).join('')}</div></div></article>`;
    }).join('') || '<p class="empty">No videos match.</p>';
    $('#vtable').innerHTML = `<table><thead><tr><th>Video</th><th>Posted</th>${PL.map((p) => `<th class="n">${p}</th>`).join('')}<th class="n">Total</th><th class="n">Likes</th><th class="n">Stayed</th><th class="n">Watched</th><th class="n">Length</th></tr></thead><tbody>${vs.map((v) => `<tr><td class="t"><span class="dot ${CC[v.channel]}"></span> <a href="${vhref(v)}">${esc(v.title)}</a></td><td>${esc(when(v.published))}</td>${PL.map((p) => `<td class="n">${v[p] ? fmt(v[p].views) : '–'}</td>`).join('')}<td class="n"><b>${fmt(v.total)}</b></td><td class="n">${fmt(likesOf(v))}</td><td class="n">${v.stayed != null ? Math.round(v.stayed) + '%' : '–'}</td><td class="n">${mmss(v.watched)}</td><td class="n">${mmss(v.lengthS)}</td></tr>`).join('')}</tbody></table>`;
  }

  // ---------- Analytics ----------
  const RANGES = { today: 'Today', '7d': '7 days', '30d': '30 days', all: 'All' }, GROUPS = { day: 'By day', week: 'By week', video: 'By video' };
  const SECTIONS = ['videos', 'platforms', 'watch', 'length', 'hours'];
  const rangeStart = (r) => r === 'today' ? todayKey() : r === '7d' ? addDays(todayKey(), -6) : r === '30d' ? addDays(todayKey(), -29) : '0000-00-00';
  const showAll = new Set();   // lists opened past their top 5 or 10 (until the page reloads)
  function anControls(q) {
    const seg = (name, opts, cur, aria) => `<div class="seg" role="group" aria-label="${aria}">${Object.entries(opts).map(([k, l]) => `<a role="button" href="${esc(anLink({ ...q, [name]: k }))}" aria-pressed="${k === cur}">${l}</a>`).join('')}</div>`;
    const pls = { all: innerWidth < 640 ? 'All' : 'All platforms', ...Object.fromEntries(plsFor().map((p) => [p, p])) };
    $('#an-controls').innerHTML = `<div class="ctl"><span class="ctl-l">Range</span>${seg('r', RANGES, q.r, 'Time range')}</div>
      <div class="ctl"><span class="ctl-l">Group</span>${seg('g', GROUPS, q.g, 'Group by')}</div>
      <div class="ctl"><span class="ctl-l">Platform</span>${seg('p', pls, q.p, 'Platform')}</div>`;
  }
  const anLink = (q, ch = state.ch) => { const x = {}; for (const k of ['r', 'g', 'p', 'o']) if (q[k] && !(k === 'o' && !q[k].length) && !(k === 'p' && q[k] === 'all')) x[k] = Array.isArray(q[k]) ? q[k].join(',') : q[k]; return link('analytics', x, ch); };
  function anVideos(q) {   // videos posted inside the range, with views on the chosen platform
    const start = rangeStart(q.r);
    return vids().filter((v) => v.day >= start && (q.p === 'all' || v[q.p]));
  }
  const vval = (v, p) => p === 'all' ? v.total : ((v[p] && v[p].views) || 0);

  function renderAnalytics() {
    const q = state.an; if (!plsFor().includes(q.p)) q.p = 'all';
    anControls(q);
    const vs = anVideos(q), org = vs.filter((v) => !v.paid), pls = q.p === 'all' ? plsFor() : [q.p], parts = pls.map((p) => [PC[p], p]);
    const rangeTxt = q.r === 'today' ? 'today' : q.r === 'all' ? 'since we started counting' : `over the last ${RANGES[q.r]}`;
    $$('.plat-legend').forEach((e) => legend(e, pls.map((p) => [PC[p], p])));
    findings(vids());
    legend($('#an-card-posts .ch-legend'), q.r === 'today' ? [] : scopeChs().map((c) => [CC[c], NAMES[c]]));
    legend($('#an-card-likes .plat-legend'), pls.map((p) => [PC[p], p]));
    // --- summary: views, likes, posts, followers ---
    const periodRows = (metric, ps) => {
      if (q.r === 'today') return hourGains(metric).map((r) => ({ ...r, tip: `<b>${esc(r.label)}</b>${ps.map((p) => trow(PC[p], p, fmt(r.by[p]))).join('')}` }));
      const start = rangeStart(q.r); let rows = dayGains(metric, scopeChs(), ps).filter((r) => r.key >= start);
      if (q.g === 'week') { const m = new Map(); for (const r of rows) { const k = wkey(r.key); const e = m.get(k) || { key: k, by: {}, total: 0, partial: false }; for (const p of ps) e.by[p] = (e.by[p] || 0) + (r.by[p] || 0); e.total += r.total; e.partial = e.partial || r.partial; m.set(k, e); } rows = [...m.values()]; }
      return rows.map((r) => ({ ...r, label: q.g === 'week' ? 'wk ' + dlabel(r.key) : dlabel(r.key), tip: `<b>${q.g === 'week' ? 'Week of ' : ''}${esc(dlabel(r.key))}${r.key === todayKey() ? ' (so far)' : ''}</b>${r.partial ? `<div style="color:var(--muted)">counted from ${esc(hm(r.from))}, the first reading</div>` : ''}${ps.map((p) => trow(PC[p], p, fmt(r.by[p]))).join('')}${trow('', 'Total', fmt(r.total))}` }));
    };
    const sumCard = (id, title, line, head) => { $(`#an-${id}-title`).textContent = title; $(`#an-${id}-line`).textContent = line; $(`#an-${id}-head`).innerHTML = head; };
    const rankRows = (list, valFn, fmtFn) => list.slice(0, 10).map((v) => ({ label: noEmoji(v.title), ch: CC[v.channel], value: valFn(v), valueLabel: fmtFn ? fmtFn(v) : undefined, parts: [[CC[v.channel], valFn(v)]], tip: videoTip(v), href: vhref(v) }));
    if (q.g === 'video') {
      const byV = [...org].sort((a, b) => vval(b, q.p) - vval(a, q.p));
      sumCard('views', 'Views by video', `The ten most viewed videos posted ${rangeTxt}${q.p === 'all' ? '' : ', ' + q.p + ' views'}. Tap one for its numbers.`, `<b>${fmt(byV.reduce((s, v) => s + vval(v, q.p), 0))}</b> views`);
      hbars($('#an-views'), byV.slice(0, 10).map((v) => ({ label: noEmoji(v.title), ch: CC[v.channel], value: vval(v, q.p), parts: pls.map((p) => [PC[p], (v[p] && v[p].views) || 0]), tip: videoTip(v), href: vhref(v) })), { empty: 'No videos posted in this range.' });
      const lp = pls, byL = [...org].sort((a, b) => likesOf(b, q.p === 'all' ? null : q.p) - likesOf(a, q.p === 'all' ? null : q.p));
      sumCard('likes', 'Likes by video', `The ten most liked videos posted ${rangeTxt}.`, `<b>${fmt(byL.reduce((s, v) => s + likesOf(v, q.p === 'all' ? null : q.p), 0))}</b> likes`);
      hbars($('#an-likes'), byL.slice(0, 10).filter((v) => likesOf(v) > 0).map((v) => ({ label: noEmoji(v.title), ch: CC[v.channel], value: likesOf(v, q.p === 'all' ? null : q.p), parts: lp.map((p) => [PC[p], likesOf(v, p)]), tip: videoTip(v, trow('', 'Likes', fmt(likesOf(v)))), href: vhref(v) })), { empty: 'No likes in this range yet.' });
    } else {
      const vr = periodRows('views', pls), vt = vr.reduce((s, r) => s + r.total, 0);
      sumCard('views', q.r === 'today' ? 'Views gained each hour today' : `Views gained ${q.g === 'week' ? 'each week' : 'each day'}`, `New views on every video, all posts counted, ${rangeTxt}. Faded bars started mid-day, at the Mac's first reading.`, `<b>+${fmt(vt)}</b> views`);
      vbars($('#an-views'), vr, { parts, aria: 'Views gained per period', empty: 'The Mac has not kept readings for this range yet.' });
      const lp = pls, lr = lp.length ? periodRows('likes', lp) : [], lt = lr.reduce((s, r) => s + r.total, 0);
      if (lr.some((r) => r.total)) {
        sumCard('likes', q.r === 'today' ? 'Likes gained each hour today' : `Likes gained ${q.g === 'week' ? 'each week' : 'each day'}`, `New likes ${rangeTxt}. Counted since Dec 15 (Instagram's since that evening).`, `<b>+${fmt(lt)}</b> likes`);
        vbars($('#an-likes'), lr, { parts: lp.map((p) => [PC[p], p]), aria: 'Likes gained per period' });
      } else {   // likes readings started on Dec 15 evening: until there are two days, show likes by the day the video went out
        const start = rangeStart(q.r), days = {}; for (const v of org.filter((v) => v.day >= start)) { const k = q.g === 'week' ? wkey(v.day) : v.day; days[k] = days[k] || { key: k, by: {}, total: 0 }; for (const p of lp) { days[k].by[p] = (days[k].by[p] || 0) + likesOf(v, p); days[k].total += likesOf(v, p); } }
        const rows = Object.values(days).sort((a, b) => a.key.localeCompare(b.key)).map((r) => ({ ...r, label: dlabel(r.key), tip: `<b>Posted ${q.g === 'week' ? 'the week of ' : ''}${esc(dlabel(r.key))}</b>${lp.map((p) => trow(PC[p], p, fmt(r.by[p]))).join('')}` }));
        sumCard('likes', 'Likes, by the day the video went out', `Likes so far on the videos posted each ${q.g === 'week' ? 'week' : 'day'}. Likes gained per day appear once the Mac has two days of likes readings.`, `<b>${fmt(rows.reduce((s, r) => s + r.total, 0))}</b> likes`);
        vbars($('#an-likes'), rows, { parts: lp.map((p) => [PC[p], p]), aria: 'Likes by posting day', empty: 'No videos posted in this range.' });
      }
    }
    // posts
    const start = rangeStart(q.r), cs = scopeChs(), inR = vids().filter((v) => v.day >= start), tgt = cs.reduce((s, c) => s + target(c), 0);
    if (q.r === 'today') {
      $('#an-posts-title').textContent = 'Posted today'; $('#an-posts-line').textContent = 'New videos today against the target (each goes to every platform the channel is on).'; $('#an-posts-head').innerHTML = `<b>${inR.length}</b> of ${tgt}`;
      $('#an-posts').innerHTML = `<div class="statbig"><b>${inR.length}</b><span>of ${tgt} posted today</span></div>${inR.length ? `<ul class="vlist">${inR.map((v) => `<li><a href="${vhref(v)}"><span class="dot ${CC[v.channel]}"></span>${esc(noEmoji(v.title))}<span class="n">${esc(hm(v.published))}</span></a></li>`).join('')}</ul>` : ''}`;
    } else {
      const first = inR.map((v) => v.day).sort()[0] || todayKey(), keys = []; for (let k = first; k <= todayKey(); k = addDays(k, 1)) keys.push(k);
      const per = new Map(); for (const k of keys) { const kk = q.g === 'week' ? wkey(k) : k; if (!per.has(kk)) per.set(kk, { key: kk, by: Object.fromEntries(cs.map((c) => [c, 0])), total: 0 }); }
      for (const v of inR) { const kk = q.g === 'week' ? wkey(v.day) : v.day; const e = per.get(kk); if (e) { e.by[v.channel]++; e.total++; } }
      const rows = [...per.values()].map((r) => ({ ...r, label: q.g === 'week' ? 'wk ' + dlabel(r.key) : dlabel(r.key), tip: `<b>${q.g === 'week' ? 'Week of ' : ''}${esc(dlabel(r.key))}</b>${cs.map((c) => trow(CC[c], NAMES[c], r.by[c])).join('')}` }));
      $('#an-posts-title').textContent = `Videos posted ${q.g === 'week' ? 'each week' : 'each day'}`; $('#an-posts-line').textContent = `New videos ${rangeTxt}, by channel. The line is the target: ${tgt * (q.g === 'week' ? 7 : 1)} a ${q.g === 'week' ? 'week' : 'day'}${cs.length > 1 ? ' for these channels together' : ''}.`;
      $('#an-posts-head').innerHTML = `<b>${inR.length}</b> videos`;
      vbars($('#an-posts'), rows, { parts: cs.map((c) => [CC[c], c]), ref: tgt * (q.g === 'week' ? 7 : 1), refLabel: `target ${tgt * (q.g === 'week' ? 7 : 1)}`, int: true, aria: 'Videos posted per period', empty: 'No videos posted in this range.' });
    }
    // followers
    const fr = series('followers', cs, pls).filter((x) => dkey(x.t) >= start), fl = followersNow(), ftot = pls.map((p) => fl[p]).filter((x) => x != null).reduce((a, b) => a + b, 0);
    $('#an-followers-head').innerHTML = `<b>${fmt(ftot)}</b> followers`;
    $('#an-followers-line').textContent = `Followers on each platform ${rangeTxt}, read every 15 minutes.`;
    lineChart($('#an-followers'), pls.map((p) => ({ name: p, cls: PC[p], pts: fr.filter((x) => x.by[p] != null).map((x) => [x.t, x.by[p]]) })).filter((s) => s.pts.length), { endLabels: true, xticks: timeTicks, xname: (t) => when(new Date(t).toISOString()), aria: 'Followers over time', empty: 'No follower readings for this range yet.' });
    legend($('#an-followers-legend'), pls.map((p) => [PC[p], p, true]));
    sections(q, vs, org);
    // a drill-down asked for one chart: open its section if it has one, bring it into view and mark it for a moment
    if (state.focus) { const f = state.focus; state.focus = null; const el = $(`#an-card-${f}`) || $(`#an-sec-${f}`); if (el) { if (el.tagName === 'DETAILS') el.open = true; requestAnimationFrame(() => { el.scrollIntoView({ block: 'start' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); }); } }
  }

  function sections(q, vs, org) {
    const open = new Set(q.o || []);
    const sec = (id, title, head, body) => `<details class="card sec" id="an-sec-${id}" data-sec="${id}"${open.has(id) ? ' open' : ''}><summary><span class="st">${title}</span><span class="sh">${head}</span>${CHEV}</summary><div class="sbody">${open.has(id) ? body() : ''}</div></details>`;
    const more = (id, n, shown) => n > shown ? `<button type="button" class="more-btn" data-more="${id}">Show all ${n}</button>` : (showAll.has(id) && n > 5 ? `<button type="button" class="more-btn" data-less="${id}">Show fewer</button>` : '');
    const lim = (id, n) => showAll.has(id) ? Infinity : n;
    const rk = [...org].sort((a, b) => vval(b, q.p) - vval(a, q.p)), topV = rk[0];
    const sh = PL.filter((p) => plsFor().includes(p)), byP = Object.fromEntries(sh.map((p) => [p, org.reduce((s, v) => s + ((v[p] && v[p].views) || 0), 0)])), tp = sh.reduce((s, p) => s + byP[p], 0), lead = [...sh].sort((a, b) => byP[b] - byP[a])[0];
    const st = vs.filter((v) => v.stayed != null), stAvg = st.length ? st.reduce((s, v) => s + v.stayed, 0) / st.length : null;
    const lk = org.filter((v) => v.lengthS && v.hours > 6), shrt = lk.filter((v) => v.lengthS <= 50), lng = lk.filter((v) => v.lengthS > 60);
    const curves = state.a.curves || {}, early = []; for (const v of org) { const c = curves[v.channel + ':' + v.key]; if (!c) continue; const pts = c.filter((p) => p[1] != null && p[0] <= 48).map((p) => [p[0], p[1]]); if (pts.length >= 2) early.push({ v, pts: [[0, 0], ...pts] }); }
    const at6 = (e) => { const p = e.pts.filter((x) => x[0] <= 6).pop(); return p ? p[1] : 0; }; early.sort((a, b) => at6(b) - at6(a));
    const filt = (state.vfilter || '').toLowerCase(), rkF = filt ? rk.filter((v) => v.title.toLowerCase().includes(filt)) : rk;
    $('#an-sections').innerHTML = [
      sec('videos', 'Videos', rk.length ? `${rk.length} videos · top: ${esc(trunc(noEmoji(topV.title), 30))} ${short(vval(topV, q.p))}` : 'No videos in this range', () => `<div class="sec-tools"><label class="sr" for="vfind">Find a video</label><input id="vfind" type="search" placeholder="Find a video" value="${esc(state.vfilter || '')}"></div>
        <div class="legend plat-legend"></div><div class="chart" id="an-rank"></div>${more('rank', rkF.length, Math.min(rkF.length, lim('rank', 5)))}`),
      sec('platforms', 'Platforms', tp ? `${lead} ${Math.round(100 * byP[lead] / tp)}% of views` : 'No views yet', () => `<div id="an-psplit"></div><h3 class="subh">Where each video lands</h3><div class="legend plat-legend"></div><div class="chart" id="an-share"></div>${more('share', org.filter((v) => v.total >= 50).length, Math.min(org.filter((v) => v.total >= 50).length, lim('share', 5)))}`),
      sec('watch', 'Watch-through', stAvg != null ? `stayed ${Math.round(stAvg)}% on average · ${st.filter((v) => v.stayed >= GOOD).length} of ${st.length} at ${GOOD}%+` : 'No YouTube Studio numbers yet', () => `<h3 class="subh">Stayed to watch</h3><p class="hint">Share of people shown the Short on YouTube who did not swipe away. The line is ${GOOD}%.</p><div class="chart" id="an-stayed"></div>${more('stayed', st.length, Math.min(st.length, lim('stayed', 5)))}
        <h3 class="subh">How much of each video gets watched</h3><p class="hint">Average view (filled) against the video's length (track).</p><div class="chart" id="an-avd"></div>${more('avd', vs.filter((v) => v.watched && v.lengthS).length, Math.min(vs.filter((v) => v.watched && v.lengthS).length, lim('avd', 5)))}`),
      sec('length', 'Length', shrt.length && lng.length ? `50 s or less: median ${short(median(shrt.map((v) => v.total)))} · over 1 min: ${short(median(lng.map((v) => v.total)))}` : `${lk.length} videos with a known length`, () => `<p class="hint">Each dot is a video: its length across, its views up. TikTok only pays for videos over a minute (the line). Tap a dot for the video.</p><div class="legend ch-legend"></div><div class="chart" id="an-len"></div>`),
      sec('hours', 'First hours on YouTube', early.length ? `fastest first 6 h: ${esc(trunc(noEmoji(early[0].v.title), 28))} ${short(at6(early[0]))}` : 'Recorded for new videos from Dec 15', () => `<p class="hint">YouTube views by hours since posting, one line per video. Where a line flattens, YouTube stopped showing it. Tap a line for the video.</p><div class="legend" id="an-early-legend"></div><div class="chart" id="an-early"></div>`),
    ].join('');
    $$('#an-sections .plat-legend').forEach((e) => legend(e, (q.p === 'all' ? plsFor() : [q.p]).map((p) => [PC[p], p])));
    $$('#an-sections .ch-legend').forEach((e) => legend(e, scopeChs().map((c) => [CC[c], NAMES[c]])));
    const pls = q.p === 'all' ? plsFor() : [q.p];
    if (open.has('videos')) hbars($('#an-rank'), rkF.slice(0, lim('rank', 5)).map((v) => ({ label: noEmoji(v.title), ch: CC[v.channel], value: vval(v, q.p), parts: pls.map((p) => [PC[p], (v[p] && v[p].views) || 0]), tip: videoTip(v), href: vhref(v) })), { aria: 'Views per video, ranked', empty: filt ? 'No video matches.' : 'No videos in this range.' });
    if (open.has('platforms')) {
      $('#an-psplit').innerHTML = scopeChs().map((c) => { const cv = org.filter((v) => v.channel === c), ps = plOf(c), by = Object.fromEntries(ps.map((p) => [p, cv.reduce((s, v) => s + ((v[p] && v[p].views) || 0), 0)])), tot = ps.reduce((s, p) => s + by[p], 0);
        return tot ? `<div class="splitrow"><div class="head"><span><span class="dot ${CC[c]}"></span>${NAMES[c]}</span><span>${fmt(tot)}</span></div><div class="split">${ps.filter((p) => by[p]).map((p) => `<span class="${PC[p]}" style="width:${100 * by[p] / tot}%"></span>`).join('')}</div><div class="splitlab">${ps.map((p) => `<span><span class="dot ${PC[p]}"></span>${p} ${fmt(by[p])} · ${Math.round(100 * by[p] / tot)}%</span>`).join('')}</div></div>` : ''; }).join('') || '<p class="empty">No views in this range.</p>';
      const shv = org.filter((v) => v.total >= 50).sort((a, b) => b.published.localeCompare(a.published));
      hbars($('#an-share'), shv.slice(0, lim('share', 5)).map((v) => { const top = PL.filter((p) => v[p]).sort((x, y) => (v[y].views || 0) - (v[x].views || 0))[0];
        return { label: noEmoji(v.title), ch: CC[v.channel], value: 100, valueLabel: `${{ YouTube: 'YT', TikTok: 'TT', Instagram: 'IG' }[top]} ${Math.round(100 * (v[top].views || 0) / v.total)}%`, parts: PL.map((p) => [PC[p], 100 * ((v[p] && v[p].views) || 0) / v.total]), href: vhref(v),
          tip: `<b>${esc(v.title)}</b>${PL.filter((p) => v[p]).map((p) => trow(PC[p], p, `${Math.round(100 * (v[p].views || 0) / v.total)}% · ${fmt(v[p].views)}`)).join('')}` }; }), { max: 100, valW: 64, aria: 'Platform share of each video', empty: 'No video has 50 views yet.' });
    }
    if (open.has('watch')) {
      const s2 = [...st].sort((a, b) => b.stayed - a.stayed);
      hbars($('#an-stayed'), s2.slice(0, lim('stayed', 5)).map((v) => ({ label: noEmoji(v.title), ch: CC[v.channel], value: v.stayed, valueLabel: Math.round(v.stayed) + '%', parts: [[CC[v.channel], v.stayed]], href: vhref(v), tip: `<b>${esc(v.title)}</b>${trow(CC[v.channel], 'Stayed to watch', Math.round(v.stayed) + '%')}${trow('yt', 'YouTube views', fmt(v.YouTube.views))}` })), { max: 100, ref: GOOD, refLabel: `${GOOD}%`, aria: 'Stayed to watch per video', empty: 'YouTube Studio numbers have not been read for these videos.' });
      const av = vs.filter((v) => v.watched && v.lengthS).map((v) => ({ v, pct: 100 * v.watched / v.lengthS })).sort((a, b) => b.pct - a.pct), amax = Math.max(1, ...av.map((x) => Math.max(x.v.lengthS, x.v.watched)));
      hbars($('#an-avd'), av.slice(0, lim('avd', 5)).map(({ v, pct }) => ({ label: noEmoji(v.title), ch: CC[v.channel], value: v.watched, length: v.lengthS, valueLabel: `${Math.round(pct)}%`, parts: [[CC[v.channel], v.watched]], href: vhref(v), tip: `<b>${esc(v.title)}</b>${trow(CC[v.channel], 'Average view', mmss(v.watched))}${trow('', 'Length', mmss(v.lengthS))}` })), { max: amax, track: (r) => r.length, valW: 48, aria: 'Average view against length', empty: 'No video has both a length and an average view yet.' });
    }
    if (open.has('length')) lengthScatter(org);
    if (open.has('hours')) {
      legend($('#an-early-legend'), [...new Set(early.map((e) => e.v.channel))].map((c) => [CC[c], NAMES[c], true]));
      lineChart($('#an-early'), early.map((e, i) => ({ name: e.v.title, label: i < 3 ? noEmoji(e.v.title) : false, cls: CC[e.v.channel], pts: e.pts, w: i < 3 ? 2.2 : 1.4, faint: i >= 3, href: vhref(e.v) })),
        { x0: 0, x1: Math.min(48, Math.max(6, ...early.flatMap((e) => e.pts.map((p) => p[0])))), endLabels: true, endDots: false, mode: 'nearest', xname: (h) => `${h < 1 ? Math.round(h * 60) + ' min' : h.toFixed(1) + ' h'} after posting`,
          xticks: (a, b) => [0, 6, 12, 24, 36, 48].filter((h) => h <= b).map((h) => [h, h + 'h']), aria: 'YouTube views in the first 48 hours', empty: 'Hour-by-hour views are recorded for each new video from Dec 15.' });
    }
    const fi = $('#vfind'); if (fi) fi.addEventListener('input', () => { state.vfilter = fi.value; const pos = fi.selectionStart; sections(state.an, anVideos(state.an), anVideos(state.an).filter((v) => !v.paid)); const f2 = $('#vfind'); f2.focus(); f2.setSelectionRange(pos, pos); });
  }
  // sections: remember which are open (in the address and in this browser); "show all" buttons
  document.addEventListener('toggle', (e) => {
    const d = e.target; if (!d.matches || !d.matches('details.sec')) return;
    const o = new Set(state.an.o || []); const had = o.has(d.dataset.sec); if (d.open === had) return;
    if (d.open) o.add(d.dataset.sec); else o.delete(d.dataset.sec);
    state.an.o = SECTIONS.filter((s) => o.has(s)); saveAn(); history.replaceState(null, '', anLink(state.an)); draw();
  }, true);
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-more],[data-less]'); if (!b) return;
    if (b.dataset.more) showAll.add(b.dataset.more); else showAll.delete(b.dataset.less); draw();
  });

  function lengthScatter(org) {
    const el = $('#an-len'), pts = org.filter((v) => v.lengthS && v.total > 0);
    if (pts.length < 2) return emptyChart(el, 'Lengths come from TikTok Studio; not enough videos in this range have one yet.');
    const W = width(el), H = W < 500 ? 240 : 280, L = 46, R = 16, T = 12, B = 34;
    const xmax = Math.max(...pts.map((v) => v.lengthS), 70), xst = xmax <= 150 ? 30 : xmax <= 360 ? 60 : 120, xm = { max: Math.ceil(xmax / xst) * xst, ticks: Array.from({ length: Math.ceil(xmax / xst) + 1 }, (_, i) => i * xst) }, ym = nice(Math.max(...pts.map((v) => v.total)));
    const X = (s) => L + (W - L - R) * s / xm.max, Y = (v) => T + (H - T - B) * (1 - v / ym.max);
    let g = '';
    for (const v of ym.ticks) g += `<line class="gl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${short(v)}</text>`;
    for (const s of xm.ticks) g += `<text x="${X(s)}" y="${H - 14}" text-anchor="middle">${mmss(s)}</text>`;
    g += `<line class="base" x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}"/><line class="ref" x1="${X(60)}" x2="${X(60)}" y1="${T}" y2="${Y(0)}"/><text class="lab" x="${X(60) + 6}" y="${Y(0) - 6}">1 min</text>`;
    const top = [...pts].sort((a, b) => b.total - a.total).slice(0, 2);
    for (const v of pts) g += `<circle cx="${X(v.lengthS)}" cy="${Y(v.total)}" r="5.5" class="f-${CC[v.channel]}" stroke="var(--panel)" stroke-width="2"/><a href="${vhref(v)}" aria-label="${esc(v.title)}"><circle class="hit" cx="${X(v.lengthS)}" cy="${Y(v.total)}" r="13" data-tip="${tipId(videoTip(v, trow('', 'Length', mmss(v.lengthS))))}"/></a>`;
    for (const v of top) { const x = X(v.lengthS), right = x < W * .6; g += `<text class="lab" x="${right ? x + 10 : x - 10}" y="${Y(v.total) + 4}" text-anchor="${right ? 'start' : 'end'}">${esc(trunc(noEmoji(v.title), Math.floor(W / 16)))}</text>`; }
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Video length against views">${g}<text x="${W - R}" y="${H - 1}" text-anchor="end">length</text></svg>`;
  }

  function findings(vs) {
    const out = [], add = (lvl, pri, html) => out.push({ pri, html: `<li>${S[lvl]}<span>${html}</span></li>` });
    const org = vs.filter((v) => !v.paid), name = (v) => `<a href="${vhref(v)}"><b>${esc(noEmoji(v.title))}</b></a>`;
    const fresh = org.filter((v) => v.hours <= 24 && v.hours >= 1).sort((a, b) => b.total / b.hours - a.total / a.hours)[0];
    if (fresh) { const r = fresh.total / fresh.hours; add('good', 1, `Fastest in the last day: ${name(fresh)}, ${fmt(r)} view${Math.round(r) === 1 ? '' : 's'} an hour.`); }
    const rated = org.filter((v) => v.stayed != null && v.YouTube.views >= 100);
    const weak = rated.filter((v) => v.stayed < 50), good = rated.filter((v) => v.stayed >= GOOD);
    if (weak.length) add('warning', 2, `Lost people in the first second (under 50% stayed): ${weak.map((v) => `${name(v)} ${Math.round(v.stayed)}%`).join(', ')}. The opening picture is the fix.`);
    const days = [...new Set(vs.map((v) => v.day))].sort().slice(-7), pcs = scopeChs().filter((c) => target(c) === TARGET);
    if (days.length >= 2 && pcs.length) { const per = vs.filter((v) => days.includes(v.day) && pcs.includes(v.channel)).length / days.length / pcs.length; add(per >= TARGET ? 'good' : 'warning', 3, `Pace: ${per.toFixed(1)} new videos a day per channel over the last ${days.length} posting days, against a target of ${TARGET}.`); }
    const top = [...org].sort((a, b) => b.total - a.total).slice(0, 3);
    if (top.length) add('good', 4, `Most watched without paid help: ${top.map((v) => `${name(v)} ${fmt(v.total)}`).join(', ')}.`);
    if (good.length) add('good', 5, `Held people on YouTube (${GOOD}%+ stayed): ${good.map((v) => `${name(v)} ${Math.round(v.stayed)}%`).join(', ')}.`);
    const lr = org.filter((v) => likeRate(v) != null).sort((a, b) => likeRate(b) - likeRate(a))[0];
    if (lr) add('info', 6, `Most liked for its views: ${name(lr)}, ${likeRate(lr).toFixed(1)} likes per 1,000 views.`);
    for (const c of scopeChs()) {
      const cv = vids(c), ps = plOf(c), by = Object.fromEntries(ps.map((p) => [p, cv.reduce((s, v) => s + ((v[p] && v[p].views) || 0), 0)])), tot = ps.reduce((s, p) => s + by[p], 0); if (!tot || ps.length < 2) continue;
      add('info', 7, `${NAMES[c]}: ${ps.filter((p) => by[p]).sort((x, y) => by[y] - by[x]).map((p) => `${p} ${Math.round(100 * by[p] / tot)}%`).join(', ')} of views.`);
    }
    const lk = org.filter((v) => v.lengthS && v.hours > 6), sh = lk.filter((v) => v.lengthS <= 50), lg = lk.filter((v) => v.lengthS > 60);
    if (sh.length >= 2 && lg.length >= 2) add('info', 8, `Length: 50 seconds or less, median ${fmt(median(sh.map((v) => v.total)))} views a video (${sh.length} videos); over a minute, median ${fmt(median(lg.map((v) => v.total)))} (${lg.length}). Over a minute is what TikTok pays for.`);
    for (const v of vs.filter((x) => x.paid)) add('warning', 9, `${name(v)}: ${esc(v.note)}. Left out of the rankings and medians.`);
    out.sort((a, b) => a.pri - b.pri);
    const all = showAll.has('find');
    $('#an-findings').innerHTML = out.slice(0, all ? 99 : 5).map((x) => x.html).join('') || '<li class="empty">Not enough numbers yet.</li>';
    $('#an-find-more').innerHTML = out.length > 5 ? (all ? '<button type="button" class="more-btn" data-less="find">Show the top 5</button>' : `<button type="button" class="more-btn" data-more="find">Show all ${out.length}</button>`) : '';
  }

  // ---------- one video ----------
  function renderVideo() {
    const [c, key] = (state.vid || '').split('/'), v = state.a.videos.find((x) => x.channel === c && x.key === key), el = $('#video-view');
    if (!v) { el.innerHTML = `<section class="card"><p class="empty">That video is not in the numbers (it may have been taken down). <a href="#videos">All videos</a></p></section>`; $('#page-title').textContent = 'Video'; return; }
    $('#page-title').textContent = 'Video'; document.title = `${noEmoji(v.title)} · Channel Desk`;
    const same = vids(v.channel).filter((x) => !x.paid).sort((a, b) => b.total - a.total), rank = same.indexOf(v) + 1, med = median(same.map((x) => x.total));
    const pls = plOf(v.channel), row = (p) => { const x = v[p]; const u = x && safe(x.url);
      return `<tr><td><span class="dot ${PC[p]}"></span> ${p}</td><td class="n"><b>${x ? fmt(x.views) : '–'}</b></td><td class="n">${x && x.likes != null ? fmt(x.likes) : '–'}</td><td class="n">${x && x.comments != null ? fmt(x.comments) : '–'}</td><td class="n">${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">Open ↗</a>` : '–'}</td></tr>`; };
    const k = (label, val, small) => `<div class="kpi"><b>${val}</b><span>${label}${small ? ` · ${small}` : ''}</span></div>`;
    el.innerHTML = `<p><a class="back" href="${esc(link('videos', {}, state.ch))}" data-back>${CHEV.replace('class="chev"', 'class="chev left"')}Back</a></p>
      <section class="card vdetail"><a class="vd-thumb" ${vlink(v) ? `href="${esc(vlink(v))}" target="_blank" rel="noopener"` : ''} aria-label="Watch it"><span class="ph">${esc(noEmoji(v.title))}</span>${thumb(ytId(v))}</a>
        <div class="vd-body"><p class="vd-ch"><span class="dot ${CC[v.channel]}"></span> ${NAMES[v.channel]}</p><h2 class="vd-title">${esc(v.title)}${v.paid ? '<span class="tag">paid views</span>' : ''}</h2>
          <p class="sub">Posted ${esc(when(v.published))} · ${ago(v.published)}${v.lengthS ? ` · ${mmss(v.lengthS)} long` : ''}</p>
          <div class="kpis vd-k">${k('views', fmt(v.total), rank ? `#${rank} of ${same.length}` : '')}${k('likes', fmt(likesOf(v)), likeRate(v) != null ? likeRate(v).toFixed(1) + ' per 1,000 views' : '')}${k('stayed to watch', v.stayed != null ? Math.round(v.stayed) + '%' : '–', 'YouTube')}${k('average view', v.watched ? mmss(v.watched) : '–', v.watched && v.lengthS ? Math.round(100 * v.watched / v.lengthS) + '% of it' : '')}</div>
          ${med ? `<p class="hint">${v.total >= med ? `${(v.total / med).toFixed(1)}× the channel's typical video` : `${Math.round(100 * v.total / med)}% of the channel's typical video`} (median ${fmt(med)} views).</p>` : ''}
          <div class="scroll"><table><thead><tr><th>Platform</th><th class="n">Views</th><th class="n">Likes</th><th class="n">Comments</th><th class="n">Post</th></tr></thead><tbody>${pls.map(row).join('')}</tbody></table></div></div></section>
      <section class="card"><div class="card-head"><div><h2>Views in its first hours</h2><p class="hint">Views by hours since it went out, per platform, from the Mac's readings (YouTube from Dec 14, TikTok and Instagram from Dec 15).</p></div></div><div class="legend" id="vd-legend"></div><div class="chart" id="vd-curve"></div></section>`;
    const c2 = (state.a.curves || {})[v.channel + ':' + v.key] || [], ser = pls.map((p) => { const i = PL.indexOf(p) + 1; return { name: p, cls: PC[p], pts: c2.filter((x) => x[i] != null).map((x) => [x[0], x[i]]) }; }).filter((s) => s.pts.length >= 2);
    legend($('#vd-legend'), ser.map((s) => [s.cls, s.name, true]));
    lineChart($('#vd-curve'), ser, { x0: 0, x1: Math.max(1, ...ser.flatMap((s) => s.pts.map((p) => p[0]))), endLabels: true, xticks: (a, b) => [0, 1, 2, 3, 6, 12, 24, 36, 48, 72].filter((h) => h <= b && (b < 12 || h >= 6 || h === 0)).map((h) => [h, h + 'h']), xname: (h) => `${h < 1 ? Math.round(h * 60) + ' min' : h.toFixed(1) + ' h'} after posting`, aria: 'Views in the first hours', empty: v.hours > 72 ? 'This video went out before the Mac kept hour-by-hour readings.' : 'Not enough readings yet; they come every 15 minutes.' });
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
      const day = (k) => { const x = sl.filter((s) => s.day === k); return `<div class="daycol"><h3>${dayName(k)}<small>${esc(tfmt(k + 'T12:00', { weekday: 'short', month: 'short', day: 'numeric' }))} · ${(() => { const n = x.filter((s) => !s.rows.every((r) => r.status === 'To be made')).length, of = Math.max(target(c), x.length); return `${n} of ${of} slot${of === 1 ? '' : 's'} filled`; })()}</small></h3>${x.length ? `<ol class="slots">${x.map(slotHtml).join('')}</ol>` : '<p class="empty">Nothing scheduled.</p>'}</div>`; };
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
    if (state.ch === 'obh' || state.ch === 'kids') html = `<li class="empty">The retrospective notes published here are Turns Out's. ${NAMES[state.ch]}'s are not published yet.</li>`;
    $('#notes-list').innerHTML = html || `<li class="empty">${state.d ? 'No notes of this kind yet.' : 'The notes could not be loaded. Press Refresh.'}</li>`;
  }

  // ---------- Links ----------
  // every channel's public profile, and under it the creator-side page (which needs that channel's login); nothing private
  const STUDIO = { YouTube: (c) => `https://studio.youtube.com/channel/${YTID[c]}`, TikTok: () => 'https://www.tiktok.com/tiktokstudio' };
  function renderLinks() {
    const btn = (cls, ico, title, sub, url) => `<a class="lbtn ${cls}" href="${esc(url)}" target="_blank" rel="noopener"><span class="ico">${ico}</span><span class="pl"><b>${esc(title)}</b><small>${esc(sub)}</small></span><span class="arrow" aria-hidden="true">↗</span></a>`;
    const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    const groups = CHS.map((c) => `<section class="card chcard ${CC[c]} lgroup"><div class="chtop"><h2 class="chname"><span class="dot ${CC[c]}"></span>${NAMES[c]}</h2>${c === 'kids' ? '<p class="angle">Made for kids on YouTube</p>' : ''}</div>
      <div class="lgrid">${plOf(c).map((pl) => `<div class="lcol">${btn(PC[pl], ICON[pl], pl, HANDLE[c][pl], LINKS[c][pl])}${STUDIO[pl] ? btn('studio', LOCK, pl === 'YouTube' ? 'YouTube Studio' : 'TikTok Studio', "Needs that channel's login", STUDIO[pl](c)) : `<p class="lnote">Instagram has no separate studio page: the profile above is the place, signed in as the channel.</p>`}</div>`).join('')}<div class="lcol">${btn('fb', ICON.Facebook, 'Facebook', FB[c].handle, FB[c].url)}<p class="lnote">New on Dec 16. Managed by switching into the Page on Facebook; reels will arrive from Instagram once sharing is on.</p></div></div></section>`);
    const other = `<section class="card lgroup"><div class="chtop"><h2 class="chname">Other</h2></div><div class="lgrid">
      <div class="lcol">${btn('other', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9l-4 3 4 3M16 9l4 3-4 3M14 5l-4 14"/></svg>', "This tracker's code", 'github.com/kaustin923/turns-out-dashboard', 'https://github.com/kaustin923/turns-out-dashboard')}</div>
      <div class="lcol">${btn('other', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/></svg>', "Okay But How's older film page", 'kaustin923.github.io/okay-but-how-dashboard', 'https://kaustin923.github.io/okay-but-how-dashboard/')}</div></div></section>`;
    $('#links-list').innerHTML = groups.join('') + other;
  }

  // ---------- routing ----------
  // addresses: #tab[/channel][?options]. #analytics/obh?r=7d&g=day&p=YouTube&o=videos,watch&f=views, #videos/all?sort=likes&p=TikTok,
  // #video/<channel>/<key> for one video. Drill-down links push a new address, so the back button returns; changing a filter
  // replaces it. The analytics and video-list options are also remembered in this browser.
  const RENDER = { overview: renderOverview, videos: renderVideos, analytics: renderAnalytics, soon: renderSoon, notes: renderNotes, links: renderLinks, video: renderVideo };
  const AN0 = { r: '7d', g: 'day', p: 'all', o: [] }, VQ0 = { sort: 'new', p: 'all' };
  const load = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch (e) { return { ...d }; } };
  const saveAn = () => { try { localStorage.setItem('deskAn', JSON.stringify(state.an)); localStorage.setItem('deskVq', JSON.stringify(state.vq)); } catch (e) { /* no storage */ } };
  state.an = load('deskAn', AN0); state.vq = load('deskVq', VQ0);
  if (!RANGES[state.an.r]) state.an.r = '7d'; if (!GROUPS[state.an.g]) state.an.g = 'day'; if (!Array.isArray(state.an.o)) state.an.o = [];
  function parseHash() {
    const raw = location.hash.slice(1), qi = raw.indexOf('?'), path = qi < 0 ? raw : raw.slice(0, qi), qs = qi < 0 ? null : raw.slice(qi + 1);
    const [a, b, c] = path.split('/').map((x) => { try { return decodeURIComponent(x); } catch (e) { return x; } });
    const q = qs == null ? null : Object.fromEntries(new URLSearchParams(qs));
    if (a === 'video' && b && c) return { tab: 'video', vid: b + '/' + c };
    if (CHS.includes(a)) return { tab: 'overview', ch: a };
    if (a === 'next' || a === 'schedule') return { tab: 'soon', ch: b };
    if (TABS[a]) return { tab: a, ch: b, q };
    return null;
  }
  function take(p) {   // put a parsed address into the state; options given in the address replace the remembered ones
    state.tab = p.tab; if (p.ch === 'all' || CHS.includes(p.ch)) state.ch = p.ch;
    if (p.tab === 'video') state.vid = p.vid;
    if (p.tab === 'analytics' && p.q) { state.an = { r: RANGES[p.q.r] ? p.q.r : AN0.r, g: GROUPS[p.q.g] ? p.q.g : AN0.g, p: p.q.p || 'all', o: (p.q.o || '').split(',').filter((x) => SECTIONS.includes(x)) }; state.focus = p.q.f || null; if (state.focus && SECTIONS.includes(state.focus) && !state.an.o.includes(state.focus)) state.an.o.push(state.focus); }
    if (p.tab === 'videos' && p.q) state.vq = { sort: VSORT[p.q.sort] ? p.q.sort : 'new', p: p.q.p || 'all' };
    saveAn();
  }
  function canonical() {
    if (state.tab === 'video') return '#video/' + state.vid.split('/').map(encodeURIComponent).join('/');
    const base = '#' + state.tab + (state.ch === 'all' ? '' : '/' + state.ch);
    if (state.tab === 'analytics') { const u = anLink(state.an); const i = u.indexOf('?'); return base + (i < 0 ? '' : u.slice(i)); }
    if (state.tab === 'videos') { const x = {}; if (state.vq.sort !== 'new') x.sort = state.vq.sort; if (state.vq.p !== 'all') x.p = state.vq.p; return base + (Object.keys(x).length ? '?' + qstr(x) : ''); }
    return base;
  }
  function apply() {
    const navTab = state.tab === 'video' ? 'videos' : state.tab;
    $$('.tabs a').forEach((a) => { if (a.dataset.tab === navTab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== state.tab; });
    // on a phone the tab strip scrolls sideways: keep the current tab in view (Links is the sixth)
    const cur = $('.tabs a[aria-current]'); if (cur && cur.parentElement.scrollWidth > cur.parentElement.clientWidth) cur.parentElement.scrollLeft = cur.offsetLeft - (cur.parentElement.clientWidth - cur.offsetWidth) / 2;
    $$('#chseg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ch === state.ch)));
    $('#chseg').hidden = state.tab === 'video';
    if (state.tab !== 'video') { $('#page-title').textContent = TABS[state.tab] + (state.ch === 'all' ? '' : ` · ${NAMES[state.ch]}`); document.title = `${TABS[state.tab]} · Channel Desk`; }
    const want = canonical();
    if (location.hash !== want) history.replaceState(null, '', want);
    try { localStorage.setItem('desk', JSON.stringify({ tab: state.tab === 'video' ? 'videos' : state.tab, ch: state.ch })); } catch (e) { /* no storage */ }
    draw();
  }
  function draw() { if (!state.a) return; tips = []; hideTip(); try { RENDER[state.tab](); } catch (e) { console.error(e); $('#feedback').hidden = false; $('#feedback').textContent = 'Part of this tab could not be drawn: ' + e.message; } }
  let depth = 0;   // in-page steps taken, so Back can use the browser's history
  addEventListener('hashchange', () => { const p = parseHash(); if (!p) return; depth++; const moved = p.tab !== state.tab || p.tab === 'video' || (p.q && p.q.f); take(p); apply(); if (moved && !state.focus) scrollTo(0, 0); });
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-back]'); if (b && depth > 0) { e.preventDefault(); history.back(); } });
  $$('#chseg button').forEach((b) => b.addEventListener('click', () => { state.ch = b.dataset.ch; apply(); }));
  $$('#plseg button').forEach((b) => b.addEventListener('click', () => { state.vq.p = b.dataset.pl; saveAn(); apply(); }));
  $$('#noteseg button').forEach((b) => b.addEventListener('click', () => { state.noteKind = b.dataset.k; $$('#noteseg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); }));
  $('#vsort').addEventListener('change', (e) => { state.vq.sort = e.target.value; saveAn(); apply(); });
  // analytics control bar: its options are links; follow them without adding a history step
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('#an-controls a'); if (!a) return; e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); const q = parseHash(); take(q); state.focus = null; apply(); });
  let rz, lastW = innerWidth; addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rz); rz = setTimeout(draw, 150); });

  // an open tab or an installed copy of the page keeps running the code it loaded: on 12-16 Kyle's showed a two-day-old layout with fresh numbers.
  // Every refresh now asks the server which app.js the page should be running and reloads once if it is not this one.
  const BUILD = 16;
  async function newerBuild() {
    try { const r = await fetch('index.html?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return false; const m = /app\.js\?v=(\d+)/.exec(await r.text()); return !!m && +m[1] !== BUILD; } catch { return false; }
  }
  async function refresh(manual) {
    if (await newerBuild()) { try { if (sessionStorage.getItem('reloadedFor') !== 'pending') { sessionStorage.setItem('reloadedFor', 'pending'); location.reload(); return; } } catch { location.reload(); return; } } else { try { sessionStorage.removeItem('reloadedFor'); } catch {} }
    const btn = $('#refresh'), lab = btn.querySelector('.label'), fb = $('#feedback'); btn.disabled = true; lab.textContent = 'Refreshing…';
    const [a, d, f1, f2, f3] = await Promise.all([file('main', 'analytics.json'), file('main', 'data.json'), file('live-data', 'youtube.json'), file('live-data', 'youtube-obh.json'), file('live-data', 'youtube-kids.json')]);
    if (a) {
      state.a = prepare(a, [f1, f2, f3]); if (d) state.d = d;
      // the Mac reads the YouTube feeds itself on every run; GitHub's own feed read is mentioned only when it is newer (GitHub runs its timer only a few times a day)
      const feedNewer = state.a.feedCheckedAt && new Date(state.a.feedCheckedAt) > new Date(state.a.generatedAt);
      $('#freshness').textContent = `Numbers from the Mac ${ago(state.a.generatedAt)}${feedNewer ? ` · YouTube feed ${ago(state.a.feedCheckedAt)}` : ''} · refreshes itself every 5 minutes`;
      fb.hidden = !manual; fb.textContent = manual ? `Updated ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : '';
      draw();
    } else { fb.hidden = false; fb.textContent = 'Could not reach GitHub. Check the connection and press Refresh again.'; if (!state.a) $$('[data-panel]:not([hidden]) .chart, #ov-tiles').forEach((e) => { e.innerHTML = '<p class="empty">No data yet.</p>'; }); }
    btn.disabled = false; lab.textContent = 'Refresh';
  }
  $('#ov-channels').addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button.kpi'); if (!b) return; const c = b.dataset.ch, k = b.dataset.k; CHS.forEach((x) => { openKpi[x] = k; });   /* one pick switches every channel's card (Kyle, 12-16) */ renderOverview(); const again = $(`#ov-channels button.kpi[data-ch="${c}"][data-k="${k}"]`); if (again) again.focus(); });
  $('#refresh').addEventListener('click', () => refresh(true));
  const p0 = parseHash(); if (p0) take(p0);
  apply(); refresh(false);
  setInterval(() => { if (document.visibilityState === 'visible') refresh(false); }, 5 * 60 * 1000);
})();
