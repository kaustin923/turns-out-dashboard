// app.js: Channel Desk, one page with five tabs (#overview, #videos, #analytics, #soon, #links), each optionally followed
// by a channel (#videos/obh, #videos/kids, #videos/hitl). Data: analytics.json and data.json (main, written by the Mac every 15 minutes) and the
// public YouTube feeds (youtube.json, youtube-obh.json, youtube-kids.json and youtube-hitl.json on live-data, written by GitHub every 15 minutes).
// Charts are plain SVG drawn here; every number and finding is worked out in the page. No AI anywhere.
(() => {
  const REPO = 'kaustin923/turns-out-dashboard', GOOD = 60;
  const PL = ['YouTube', 'TikTok', 'Instagram', 'Facebook'], PC = { YouTube: 'yt', TikTok: 'tt', Instagram: 'ig', Facebook: 'fb' };   // Facebook Pages joined on Dec 16
  const CHS = ['turnsout', 'obh', 'kids', 'hitl'], CC = { turnsout: 'to', obh: 'obh', kids: 'dih', hitl: 'hitl' }, NAMES = { turnsout: 'Turns Out', obh: 'The Sports Board', kids: "What If I Don't?", hitl: 'Human in the Loop' }, SHORT = { turnsout: 'Turns Out', obh: 'Sports Board', kids: 'What If', hitl: 'In the Loop' };
  // every channel is on all four platforms (Human in the Loop joined on Dec 29)
  // new videos a day, per channel and from which day on: four since Dec 16 (Kyle), Human in the Loop two from Dec 30. Before Dec 16 there was no
  // target: a day then counts as the videos it had.
  const PLS = {}, plOf = (c) => PLS[c] || PL, TARGETS = { all: [['2026-12-16', 4]], hitl: [['2026-12-16', 4], ['2026-12-30', 2]] };
  const target = (c, day = dkey(Date.now())) => (TARGETS[c] || TARGETS.all).reduce((n, [from, x]) => (day >= from ? x : n), 0);
  const YTID = { turnsout: 'UCtmU7HMr2vINZPzE5QyMZ7A', obh: 'UCLbwaCjAvlOVcYvRpicZuLQ', kids: 'UCuUhv997_4jSoWG_B3H9Pdw', hitl: 'UCbziD63fhIYbRqRERNz9j7w' };
  const HANDLE = { turnsout: { YouTube: '@turnsoutminute', TikTok: '@turnsoutminute', Instagram: '@turnsoutminute', Facebook: 'Turns Out' },
    obh: { YouTube: '@okaybuthowstudio', TikTok: '@thesportsboardhq', Instagram: '@thesportsboardhq', Facebook: '@okaybuthowstudio' }, kids: { YouTube: '@whatifidontshow', TikTok: '@whatifidont64', Instagram: '@doihavetoshow', Facebook: '@doihavetoshow' },
    hitl: { YouTube: '@humanintheloopdaily', TikTok: '@humanintheloophq', Instagram: '@humanintheloopdaily', Facebook: 'Human in the Loop' } };
  const LINKS = { turnsout: { YouTube: 'https://www.youtube.com/@turnsoutminute', TikTok: 'https://www.tiktok.com/@turnsoutminute', Instagram: 'https://www.instagram.com/turnsoutminute/', Facebook: 'https://www.facebook.com/profile.php?id=61597449969803' },
    obh: { YouTube: 'https://www.youtube.com/@okaybuthowstudio', TikTok: 'https://www.tiktok.com/@thesportsboardhq', Instagram: 'https://www.instagram.com/thesportsboardhq/', Facebook: 'https://www.facebook.com/okaybuthowstudio' },
    kids: { YouTube: 'https://www.youtube.com/@whatifidontshow', TikTok: 'https://www.tiktok.com/@whatifidont64', Instagram: 'https://www.instagram.com/doihavetoshow/', Facebook: 'https://www.facebook.com/doihavetoshow' },
    hitl: { YouTube: 'https://www.youtube.com/@humanintheloopdaily', TikTok: 'https://www.tiktok.com/@humanintheloophq', Instagram: 'https://www.instagram.com/humanintheloopdaily/', Facebook: 'https://www.facebook.com/profile.php?id=61597833587903' } };
  // Facebook Pages (made Dec 16): shown as a fourth account on each channel; no numbers are collected from Facebook yet
  const FB = { turnsout: { handle: 'Turns Out', url: 'https://www.facebook.com/profile.php?id=61597449969803', note: 'Page set up' },
    obh: { handle: '@okaybuthowstudio', url: 'https://www.facebook.com/okaybuthowstudio', note: 'Page set up' },
    kids: { handle: '@doihavetoshow', url: 'https://www.facebook.com/doihavetoshow', note: 'Instagram linked' },
    hitl: { handle: 'Human in the Loop', url: 'https://www.facebook.com/profile.php?id=61597833587903', note: 'Page set up' } };
  const TABS = { overview: 'Overview', videos: 'Videos', analytics: 'Analytics', money: 'Monetization', soon: 'Coming soon', links: 'Links' };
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

  const state = { a: null, tab: 'overview', ch: 'all', noteKind: 'all', an: null, vq: null, vid: null, focus: null };   // an: the filters every tab shares (range r, platform p, grouping g, open sections o)
  try { const s = JSON.parse(localStorage.getItem('desk') || '{}'); if (TABS[s.tab]) state.tab = s.tab; if (s.ch === 'all' || CHS.includes(s.ch)) state.ch = s.ch; } catch (e) { /* no storage */ }
  const inScope = (ch) => state.ch === 'all' || state.ch === ch;

  // ---------- data ----------
  async function file(ref, name) {
    // the page's own copy first: it has no limit. GitHub's API allows 60 reads an hour from one address, and five reads every five minutes used all of
    // them with one tab open; after that the page fell back to a copy up to five minutes older, so numbers could step backwards (12-28)
    const get = (u, o = {}) => fetch(u, { cache: 'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(25000) : undefined, ...o }), t = Date.now();
    const own = () => get(`${name}?t=${t}`), raw = () => get(`https://raw.githubusercontent.com/${REPO}/${ref}/${name}?t=${t}`);
    const api = () => get(`https://api.github.com/repos/${REPO}/contents/${name}?ref=${ref}`, { headers: { Accept: 'application/vnd.github.raw+json' } });
    let best = null;
    for (const go of ref === 'main' ? [own, api, raw] : [raw, api]) {
      try { const r = await go(); if (!r.ok) continue; const j = await r.json(); if (!best || (j.generatedAt || '') > (best.generatedAt || '')) best = j; } catch (e) { continue; }
      if (!best.generatedAt || Date.now() - new Date(best.generatedAt) < 30 * 60000) break;   // older than two runs: ask GitHub directly whether there is a newer one
    }
    return best;
  }

  function prepare(a, feeds) {
    const byId = {}; for (const f of feeds) if (f && f.checkedAt && new Date(f.checkedAt) > new Date(a.generatedAt)) for (const v of f.videos || []) byId[v.id] = v;   // GitHub's own reading of YouTube is often hours old: used only when it is the newer one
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

  // the numbers of a channel that were last read a while before the rest: 'YouTube Studio as of Mon 2:05 AM' (Studio is read hourly, the others every run)
  function stale(c) {
    const ck = chan(c).checked || {}, g = +new Date(state.a.generatedAt);
    return [...PL.slice(1), 'YouTube Studio'].filter((p) => ck[p] && g - new Date(ck[p]) > (p === 'YouTube Studio' ? 150 : 60) * 60000).map((p) => `${p} as of ${tfmt(ck[p], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`).join(' · ');
  }
  // the same for one platform: the accounts whose numbers there are older than the rest
  function staleOn(p, cs) {
    const g = +new Date(state.a.generatedAt);
    return cs.map((c) => { const ck = chan(c).checked || {}, t = p === 'YouTube' ? ck['YouTube Studio'] : ck[p]; return t && g - new Date(t) > (p === 'YouTube' ? 150 : 60) * 60000 ? `${NAMES[c]}${p === 'YouTube' ? ' (Studio)' : ''} as of ${tfmt(t, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}` : ''; }).filter(Boolean).join(' · ');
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
  const heldSlot = (s) => s.rows.every((r) => r.status === 'Held' || r.status === 'Deleted');   // a video kept back or taken down is not one of the day's posts
  function postsToday(ch) {
    const t = dkey(Date.now()), posted = vids(ch).filter((v) => v.day === t).length;
    const cs = ch === 'all' ? CHS : [ch]; let planned = 0, open = 0;
    for (const c of cs) for (const s of slotsOf(sched(c).filter((r) => r.day === t))) {
      if (heldSlot(s)) continue;
      if (s.rows.some((r) => r.status === 'Public')) continue;
      const st = s.rows.map(effStatus);
      if (st.every((x) => x === 'To be made' || x === 'Missed')) { if (st.includes('To be made')) open++; } else if (!st.every((x) => x === 'Missed')) planned++;
    }
    return { posted, planned, open };
  }
  // how many videos one channel was to post on a day. The target counts new videos only: a slot with no YouTube row is a repost or a late cross-post (a TikTok
  // second chance, last night's video reaching the other platforms). A day with more videos than its target counts as the videos it had.
  function dayTarget(c, day) {
    const slots = day === dkey(Date.now()) ? slotsOf(sched(c).filter((r) => r.day === day)).filter((s) => !heldSlot(s) && s.rows.some((r) => r.platform === 'YouTube')).length : 0;
    return Math.max(target(c, day), slots, vids(c).filter((v) => v.day === day).length);
  }
  // videos posted against the target, over the days of a range: {posted, target, by: {channel: {posted, target}}}. A channel counts from its first video there.
  function progress(cs, pls, r = state.an.r) {
    const by = {}, t = dkey(Date.now()), out = { posted: 0, target: 0, by };
    for (const c of cs) {
      const vs = vids(c).filter((v) => pls.some((p) => v[p])), first = vs.reduce((m, v) => (v.day < m ? v.day : m), t), start = rangeStart(r), e = by[c] = { posted: vs.filter((v) => v.day >= start).length, target: 0 };
      for (let k = first > start ? first : start; k <= t; k = addDays(k, 1)) e.target += dayTarget(c, k);
      out.posted += e.posted; out.target += e.target;
    }
    return out;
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
  // a mouse shows the tip under the pointer; a keyboard and a finger show it beside the thing itself. A first tap on a link shows its tip, a second opens it.
  let armed = null, firstTap = false, byTouch = false;   // byTouch: the last press was a finger, whose tap also moves the focus
  function tipAt(t, extra = '') {
    const html = tips[+t.dataset.tip]; if (!html) return hideTip();
    const b = t.getBoundingClientRect(); showTip(html + extra, 0, 0);
    const w = tipEl.offsetWidth, h = tipEl.offsetHeight, bar = $('#top').getBoundingClientRect().bottom, above = b.top - h - 8;
    tipEl.style.left = Math.min(Math.max(8, b.left + b.width / 2 - w / 2), innerWidth - w - 8) + 'px';
    tipEl.style.top = Math.max(8, above >= bar + 4 || b.bottom + 8 + h > innerHeight ? above : b.bottom + 8) + 'px';
  }
  const tipOf = (e) => e.target.closest && e.target.closest('[data-tip]');
  document.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const t = tipOf(e); if (t) showTip(tips[+t.dataset.tip] || '', e.clientX, e.clientY); else if (!e.target.closest || !e.target.closest('.xhover')) hideTip(); });
  document.addEventListener('pointerup', (e) => {
    firstTap = false; if (e.pointerType !== 'touch') return;
    const t = tipOf(e); if (!t) { armed = null; if (!e.target.closest || !e.target.closest('.xhover')) hideTip(); return; }
    const a = t.closest('a[href]'), on = tipEl.classList.contains('on'); firstTap = !!a && !(armed === t && on); armed = t;
    if (t instanceof SVGElement) showTip((tips[+t.dataset.tip] || '') + (a ? TAP : ''), e.clientX, e.clientY); else tipAt(t, a ? TAP : '');
  });
  const TAP = '<div class="tf">Tap again to open</div>';
  document.addEventListener('click', (e) => { if (firstTap && tipOf(e)) { e.preventDefault(); firstTap = false; } }, true);
  document.addEventListener('focusin', (e) => { const t = tipOf(e); if (t && t.matches(':focus-visible')) tipAt(t); });
  document.addEventListener('pointerdown', (e) => { byTouch = e.pointerType === 'touch'; }, true); document.addEventListener('focusout', () => { if (!byTouch) hideTip(); }); document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideTip(); });
  document.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') hideTip(); }); addEventListener('scroll', hideTip, { passive: true });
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
    const span = (x1 - x0) / 3.6e6, want = Math.max(2, Math.floor(W / 110)), steps = [1, 2, 3, 4, 6, 12, 24, 48, 96, 168, 336];
    const st = steps.find((s) => span / s <= want) || 336, out = [], d = new Date(x0); d.setMinutes(0, 0, 0);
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

  // ---------- the range (Today, 7 days, 30 days, all time) and the platform: one set of filters for every tab ----------
  const RANGES = { today: 'Today', '7d': '7 days', '30d': '30 days', all: 'All time' }, GROUPS = { day: 'By day', week: 'By week', video: 'By video' };
  const rangeStart = (r) => r === 'today' ? todayKey() : r === '7d' ? addDays(todayKey(), -6) : r === '30d' ? addDays(todayKey(), -29) : '0000-00-00';
  const rangeWord = (r = state.an.r) => ({ today: 'today', '7d': 'last 7 days', '30d': 'last 30 days', all: 'all time' }[r]);
  const ABBR = { YouTube: 'YT', TikTok: 'TT', Instagram: 'IG', Facebook: 'FB' };
  const selPls = (ch = state.ch) => (state.an.p === 'all' ? plsFor(ch) : [state.an.p]);   // the platforms the filter leaves in
  const signed = (n, r = state.an.r) => n == null || Number.isNaN(n) ? '–' : (r === 'all' ? '' : n >= 0 ? '+' : '−') + fmt(Math.abs(n));   // a gain in a range carries its sign; an all-time total does not
  const sshort = (n, r = state.an.r) => n == null ? '–' : (r === 'all' ? '' : n >= 0 ? '+' : '−') + short(Math.abs(n));

  // gains per day from the daily readings (the last reading of each local day against the day before), counted per channel and
  // per platform; metric is views, likes or followers. A number first read on some day starts at its first reading: what it
  // already held then is returned as .before (counted before we started reading, Dec 14), so the days add up to the total.
  function dayGains(metric, cs = scopeChs(), pls = plsFor()) {
    const rows = state.a.daily || [], out = [], before = {}; let hasBefore = false;
    rows.forEach((e, i) => {
      const prev = rows[i - 1], by = {}; let any = false;
      for (const p of pls) by[p] = null;
      for (const c of cs) {
        const last = ((e.last || {})[c] || {})[metric], base = prev && ((prev.last || {})[c] || {})[metric], first = ((e.first || {})[c] || {})[metric];
        if (!last) continue;
        for (const p of pls) {
          if (last[p] == null) continue;
          let b = base && base[p] != null ? base[p] : null;
          if (b == null) { if (!first || first[p] == null) continue; b = first[p]; if (b > 0) { before[p] = (before[p] || 0) + b; hasBefore = true; } }
          by[p] = (by[p] || 0) + (last[p] - b); any = true;
        }
      }
      if (any) out.push({ key: e.day, by, total: pls.reduce((s, p) => s + Math.max(0, by[p] || 0), 0) });
    });
    out.before = hasBefore ? before : null; out.firstDay = rows.length ? rows[0].day : null; out.firstT = rows.length ? rows[0].firstT : null;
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
  // the last reading of a number for one channel, optionally the last one from before a day
  const lastOf = (metric, c, before) => { let x = null; for (const e of state.a.daily || []) { if (before && e.day >= before) break; const m = ((e.last || {})[c] || {})[metric]; if (m) x = m; } return x; };
  // what the channels in scope gained in the range, per platform. A range that reaches back before the first reading holds everything counted so far.
  function gained(metric, r = state.an.r, cs = scopeChs(), pls = plsFor()) {
    const by = {}; for (const p of pls) by[p] = null;
    for (const c of cs) {
      const now = lastOf(metric, c), base = r === 'all' ? null : lastOf(metric, c, rangeStart(r)); if (!now) continue;
      for (const p of pls) if (now[p] != null) by[p] = (by[p] || 0) + now[p] - ((base && base[p]) || 0);
    }
    const known = pls.filter((p) => by[p] != null); return { by, total: known.length ? known.reduce((s, p) => s + by[p], 0) : null };
  }
  // one video's views in the range: its count now less its count at the end of the day before the range (vdaily holds, per day,
  // the videos whose numbers changed: [YouTube, TikTok, Instagram, Facebook views, likes])
  function vBase(v, r) {
    if (!v._b) v._b = {}; if (r in v._b) return v._b[r];
    const s = rangeStart(r), k = v.channel + ':' + v.key, rows = state.a.vdaily || []; let b = null;
    for (const e of rows) { if (e.day >= s) break; if (e.v[k]) b = e.v[k]; }
    if (!b && v.day < s && ((state.a.daily || [])[0] || {}).day < s) b = 'unknown';   // posted before the range, which starts after our first reading, and no count of its own from before it: nothing can be said
    return (v._b[r] = b);
  }
  function vGain(v, p = state.an.p, r = state.an.r) {
    let s = 0;
    for (const q of (p === 'all' ? PL : [p])) {
      const cur = (v[q] && v[q].views) || 0; if (r === 'all') { s += cur; continue; }
      const b = vBase(v, r); s += b == null ? cur : b === 'unknown' || b[PL.indexOf(q)] == null ? 0 : Math.max(0, cur - b[PL.indexOf(q)]);
    }
    return s;
  }
  function hourGains(metric, cs = scopeChs(), pls = plsFor()) {   // today, per hour
    const mid = new Date(); mid.setHours(0, 0, 0, 0); const out = [], hs = cs.map((c) => [c, series(metric, [c], pls)]);
    for (let hr = 0; hr <= new Date().getHours(); hr++) {
      const t0 = +mid + hr * 3.6e6, t1 = t0 + 3.6e6, by = {}, ch = {};
      for (const p of pls) by[p] = 0;
      for (const [c, h] of hs) {
        const a = h.filter((x) => x.t <= t0).pop(), b = h.filter((x) => x.t <= t1).pop(); if (!a || !b || b.t <= t0) continue;
        for (const p of pls) if (a.by[p] != null && b.by[p] != null) { const d = Math.max(0, b.by[p] - a.by[p]); by[p] += d; ch[c] = (ch[c] || 0) + d; }
      }
      const label = tfmt(t0, { hour: 'numeric' }); out.push({ key: String(hr), label, head: label, by, ch, total: pls.reduce((s, p) => s + by[p], 0) });
    }
    return out;
  }
  // gains per period for the range: hours today, else days or weeks; each row by platform (.by) and by channel (.ch). A range
  // that reaches back to the first reading starts with one bar for everything counted before it.
  function periods(metric, r = state.an.r, g = state.an.g, cs = scopeChs(), pls = plsFor()) {
    if (r === 'today') return hourGains(metric, cs, pls);
    const start = rangeStart(r), m = new Map(); let firstT = null, first = null;
    // followers can go down; a view or like count that dips is a platform recount and counts as no gain
    const put = (key, c, by) => { const e = m.get(key) || { key, by: {}, ch: {}, total: 0 }; let t = 0; for (const p of pls) { const x = metric === 'followers' ? by[p] || 0 : Math.max(0, by[p] || 0); e.by[p] = (e.by[p] || 0) + x; t += x; } e.ch[c] = (e.ch[c] || 0) + t; e.total += t; m.set(key, e); };
    for (const c of cs) {
      const rows = dayGains(metric, [c], pls); firstT = firstT || rows.firstT;
      const reach = rows.firstDay >= start; if (reach) first = g === 'week' ? wkey(rows.firstDay) : rows.firstDay;   // the range reaches back to the first reading: what was counted before it joins the first bar
      if (rows.before && reach) put(first, c, rows.before);
      for (const x of rows) if (x.key >= start) put(g === 'week' ? wkey(x.key) : x.key, c, x.by);
    }
    // Kyle, 12-23: "when we are looking at 30 days why aren't all these charts showing the last 30 days?" A 7 or 30 day range draws every day (or week) of it, empty ones too
    if (r === '7d' || r === '30d') for (let k = start; k <= todayKey(); k = addDays(k, 1)) { const kk = g === 'week' ? wkey(k) : k; if (!m.has(kk)) m.set(kk, { key: kk, by: Object.fromEntries(pls.map((p) => [p, 0])), ch: Object.fromEntries(cs.map((c) => [c, 0])), total: 0 }); }
    return [...m.values()].sort((a, b) => a.key.localeCompare(b.key)).map((e) => ({ ...e, label: (e.key === first ? 'to ' : g === 'week' ? 'wk ' : '') + dlabel(g === 'week' && e.key === first ? addDays(e.key, 6) : e.key),
      head: e.key === first ? `Everything counted up to ${g === 'week' ? 'the week of ' : ''}${dlabel(e.key)}` : `${g === 'week' ? 'Week of ' : ''}${dlabel(e.key)}${e.key === todayKey() ? ' (so far)' : ''}` }));
  }
  const ptip = (x, parts) => `<b>${esc(x.head)}</b>${parts.map(([cls, k, name]) => trow(cls, name || k, fmt(x.by[k] || 0))).join('')}${parts.length > 1 ? trow('', 'Total', fmt(x.total)) : ''}`;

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
  // Followers follow the same rule as views and likes (Kyle, 12-29): the gain in the range, the total only on All time.
  // the four numbers of a set of accounts on a set of platforms, for the range
  function kpis(cs, pls) {
    const r = state.an.r, ch = cs.length === 1 ? cs[0] : 'all', V = gained('views', r, cs, pls), L = gained('likes', r, cs, pls), F = gained('followers', r, cs, pls), pt = progress(cs, pls);
    return {
      views: { label: 'Views', value: V.total, num: signed(V.total), href: link('analytics', { f: 'views' }, ch) },
      likes: { label: 'Likes', value: L.total, num: signed(L.total), href: link('analytics', { f: 'likes' }, ch) },
      followers: { label: 'Followers', value: F.total, num: signed(F.total), href: link('analytics', { f: 'followers' }, ch) },
      videos: { label: 'Videos', value: pt.posted, num: `${fmt(pt.posted)}/${fmt(pt.target)}`, href: link('videos', { sort: 'new' }, ch), pt },
    };
  }
  // --- tooltips of the tiles and cards: what the number is, for whom and when, its parts, the exact total ---
  const KPIS = ['views', 'likes', 'followers', 'videos'];
  const allOf = (list, one, all) => (list.length === 1 ? one(list[0]) : all);
  const scopeWord = (cs, pls) => `${allOf(cs, (c) => NAMES[c], 'All accounts')} · ${allOf(pls, (p) => p, 'all platforms')}`;
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const kval = (id, cs, pls) => (id === 'videos' ? fmt(progress(cs, pls).posted) : signed(gained(id, state.an.r, cs, pls).total));
  const nowRow = (cs, pls) => (state.an.r === 'all' ? '' : `<div class="tt">${trow('', 'Followers now', fmt(gained('followers', 'all', cs, pls).total))}</div>`);
  function kpiTip(id, cs, pls, by) {   // by: 'ch' lists the accounts, 'pl' the platforms; one of them alone is not listed
    const r = state.an.r, x = kpis(cs, pls)[id], rows = by === 'ch' ? (cs.length > 1 ? cs.map((c) => [CC[c], NAMES[c], [c], pls]) : []) : (pls.length > 1 ? pls.map((p) => [PC[p], p, cs, [p]]) : []);
    const head = `<b>${x.label}</b><div class="ts">${esc(scopeWord(cs, pls))}<br>${cap(rangeWord(r))}</div>`;
    if (id === 'videos') {
      const p = x.pt, today = r === 'today' && cs.reduce((s, c) => { const t = postsToday(c); return { planned: s.planned + t.planned, open: s.open + t.open }; }, { planned: 0, open: 0 });
      return head + rows.map(([dot, name, c2, p2]) => { const q = progress(c2, p2); return trow(dot, name, `${fmt(q.posted)} of ${fmt(q.target)}`); }).join('') + `<div class="tt">${trow('', 'Posted', fmt(p.posted))}${trow('', 'Target', fmt(p.target))}${today ? trow('', 'Still planned today', fmt(today.planned)) : ''}</div>`
        + (by === 'pl' && rows.length ? '<div class="tf">One video counts once on each platform</div>' : '');
    }
    const g = id === 'followers' && r !== 'all' ? trow('', 'Followers now', fmt(gained('followers', 'all', cs, pls).total)) : '';
    return head + rows.map(([dot, name, c2, p2]) => trow(dot, name, kval(id, c2, p2))).join('') + `<div class="tt">${trow('', id === 'followers' && r !== 'all' ? 'Gained in this range' : rows.length ? 'Total' : x.label, x.num)}${g}</div>`;
  }
  function dashes(p, tip) {   // one dash a video while they fit; past that a fixed row, filled to the share posted
    const one = p.target <= 24, n = one ? p.target : 12, on = one ? p.posted : p.target ? n * p.posted / p.target : 0;
    return `<div class="dashes" role="img" aria-label="${p.posted} of ${p.target} videos posted" data-tip="${tipId(tip)}">${Array.from({ length: n }, (_, i) => { const f = Math.max(0, Math.min(1, on - i)); return `<i${f ? ` style="--f:${Math.round(f * 100)}%"` : ''}></i>`; }).join('')}</div>`;
  }
  const avatar = (c) => `<img src="avatars/${c}.png" alt="" width="20" height="20">`;
  let openKpi = 'followers';   // the KPI every card's small row is showing (followers until one is picked)
  function renderOverview() {
    const r = state.an.r, by = state.an.by, cs = scopeChs(), pls = selPls(), k = kpis(cs, pls), op = openKpi, split = by === 'ch' ? (cs.length > 1 ? 'ch' : 'pl') : (pls.length > 1 ? 'pl' : 'ch');
    $('#ov-tiles').innerHTML = KPIS.map((id) => { const x = k[id], tip = kpiTip(id, cs, pls, split);
      return `<div class="tile"><a class="kmain" href="${esc(x.href)}" data-tip="${tipId(tip)}"><span class="label">${x.label}</span><span class="num">${x.num}</span>${CHEV}</a>${id === 'videos' ? dashes(x.pt, `<b>${fmt(x.pt.posted)} posted, ${fmt(x.pt.target - x.pt.posted)} to go</b><div class="ts">${esc(scopeWord(cs, pls))}<br>${cap(rangeWord(r))}</div><div class="tf">${x.pt.target <= 24 ? 'One dash is one video' : `The row is the target of ${fmt(x.pt.target)}; the filled part is posted`}</div>`) : ''}</div>`; }).join('');
    // the cards: one an account with its platforms below, or one a platform with the accounts below. The four numbers are switches for the small row
    // (Kyle, 12-16: "why would it not put the likes instead of the followers. we don't need the dropdown")
    const cards = by === 'ch' ? cs.map((c) => ({ id: c, name: NAMES[c], dot: CC[c], cs: [c], pls, subs: plOf(c).map((p) => ({ c, p, off: !pls.includes(p) })), note: stale(c) }))
      : pls.map((p) => ({ id: p, name: p, dot: PC[p], ico: true, cs, pls: [p], subs: CHS.filter((c) => plOf(c).includes(p)).map((c) => ({ c, p, off: !cs.includes(c) })), note: staleOn(p, cs) }));
    $('#ov-channels').innerHTML = cards.map((d) => {
      const x = kpis(d.cs, d.pls), pt = progress(d.cs, d.pls, 'today'), sb = by === 'ch' ? 'pl' : 'ch';
      const mini = (id) => `<button type="button" class="kpi" data-ch="${d.id}" data-k="${id}" aria-pressed="${op === id}" data-tip="${tipId(kpiTip(id, d.cs, d.pls, sb))}"><b>${(id === 'videos' ? short : sshort)(x[id].value)}</b><span>${x[id].label.toLowerCase()}${id === 'videos' ? `<i class="kt"> · ${pt.posted}/${pt.target} today</i>` : ''}</span></button>`;
      const chip = ({ c, p, off }) => { const v = (id) => kval(id, [c], [p]), n = op !== 'videos' ? sshort(gained(op, r, [c], [p]).total) : v(op), url = safe(((chan(c).links || {})[p])) || LINKS[c][p];
        const tip = `<b>${esc(by === 'ch' ? p : NAMES[c])}</b><div class="ts">${esc(by === 'ch' ? NAMES[c] : p)}${/^@/.test(HANDLE[c][p]) ? ' · ' + esc(HANDLE[c][p]) : ''}<br>${cap(rangeWord(r))}</div>${KPIS.map((id) => `<div class="${id === op ? 'hi' : ''}">${trow('', cap(id), v(id))}</div>`).join('')}${nowRow([c], [p])}${off ? '<div class="tf">Outside the filter: not in the totals</div>' : ''}`;
        return `<a class="pchip ${by === 'ch' ? PC[p] : 'acc'}${off ? ' off' : ''}" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${esc(NAMES[c])} on ${p}: ${v(op)} ${op}" data-tip="${tipId(tip)}"><span class="ico">${by === 'ch' ? ICON[p] : avatar(c)}</span><b>${n}</b></a>`; };
      const nameTip = `<b>${esc(d.name)}</b><div class="ts">${by === 'ch' ? `On ${d.subs.length} platforms` : `${d.subs.length} accounts`} · ${rangeWord(r)}</div>${KPIS.map((id) => trow('', cap(id), kval(id, d.cs, d.pls))).join('')}${nowRow(d.cs, d.pls)}`;
      return `<section class="card chcard"><div class="chtop"><h2 class="chname" data-tip="${tipId(nameTip)}"><span class="dot ${d.dot}"></span>${d.ico ? `<span class="hico ${d.dot}">${ICON[d.id]}</span>` : ''}${esc(d.name)}</h2></div>
        <div class="kpis">${KPIS.map(mini).join('')}</div>
        <div class="pchips">${d.subs.map(chip).join('')}</div>${d.note ? `<p class="asof">${esc(d.note)}</p>` : ''}</section>`;
    }).join('');
    $('#ov-channels').className = cards.length > 1 ? 'grid-3 four' : 'grid-2';
    topVideos(); growth(); platformSplit(); spotlight();
  }

  // the videos that gained the most views in the range, one column per platform
  function topVideos() {
    const r = state.an.r, p = state.an.p, pls = selPls();
    const rows = vids().filter((v) => !v.paid && pls.some((q) => v[q])).map((v) => ({ v, g: vGain(v, p, r) })).filter((x) => x.g > 0).sort((a, b) => b.g - a.g).slice(0, 8);
    $('#ov-top-title').textContent = r === 'all' ? 'Top videos' : `Top videos, ${rangeWord(r)}`;
    $('#ov-top').innerHTML = rows.length ? `<table class="dt" data-def="gain:-1"><thead><tr><th>Video</th>${pls.length > 1 ? pls.map((q) => `<th class="n pcol" data-c="${q}"><span class="dot ${PC[q]}"></span> ${ABBR[q]}</th>`).join('') : ''}<th class="n" data-c="gain">${r === 'all' ? 'Views' : 'Gained'}</th><th class="n">Likes</th></tr></thead><tbody>${rows.map(({ v, g }) => `<tr><td class="t"><a href="${vhref(v)}" title="${esc(v.title)}"><span class="dot ${CC[v.channel]}"></span> ${esc(noEmoji(v.title))}</a></td>${pls.length > 1 ? pls.map((q) => `<td class="n pcol">${v[q] ? fmt(vGain(v, q, r)) : '–'}</td>`).join('') : ''}<td class="n"><b>${signed(g)}</b></td><td class="n">${fmt(likesOf(v, p === 'all' ? null : p))}</td></tr>`).join('')}</tbody></table>` : '<p class="empty">No views in this range yet.</p>';
  }

  // Spotlight: the top video for the filters in force (channel, range, platform). Its count is the first row of "Top videos";
  // the picture is YouTube's own vertical still of the Short, and each platform chip opens the video there
  const spotThumb = (v, cls) => { const id = ytId(v); return id ? `<img class="${cls}" src="https://i.ytimg.com/vi/${id}/oar2.jpg" alt="" loading="lazy" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${id}/hqdefault.jpg'">` : `<span class="${cls} nothumb"></span>`; };
  function spotlight() {
    const r = state.an.r, p = state.an.p, pls = selPls();
    const rows = vids().filter((v) => !v.paid && pls.some((q) => v[q])).map((v) => ({ v, g: vGain(v, p, r) })).filter((x) => x.g > 0).sort((a, b) => b.g - a.g).slice(0, 3);
    $('#ov-spot-head').textContent = rows.length ? rangeWord(r) : '';
    if (!rows.length) { $('#ov-spot').innerHTML = '<p class="empty">No views in this range yet.</p>'; return; }
    const [top, ...rest] = rows, v = top.v;
    const links = PL.filter((q) => v[q] && safe(v[q].url)).map((q) => `<a class="pchip ${PC[q]}${pls.includes(q) ? '' : ' off'}" href="${esc(v[q].url)}" target="_blank" rel="noopener" title="Open on ${q}"><span class="ico">${ICON[q]}</span><b>${signed(vGain(v, q, r), r)}</b></a>`).join('');
    $('#ov-spot').innerHTML = `<div class="spot-top"><a class="spot-pic" href="${vhref(v)}">${spotThumb(v, 'spot-img')}</a><div class="spot-body"><span class="spot-ch"><span class="dot ${CC[v.channel]}"></span>${NAMES[v.channel]}</span><a class="spot-title" href="${vhref(v)}">${esc(noEmoji(v.title))}</a><span class="spot-num">${signed(top.g, r)}<small> ${r === 'all' ? 'views' : 'views gained'}</small></span><span class="spot-meta">${fmt(likesOf(v, p === 'all' ? null : p))} likes</span><div class="spot-links">${links}</div></div></div>`
      + (rest.length ? `<ul class="spot-rest">${rest.map(({ v: w, g }) => `<li><a href="${vhref(w)}">${spotThumb(w, 'spot-sm')}<span class="dot ${CC[w.channel]}"></span><span class="spot-rt">${esc(noEmoji(w.title))}</span></a><span class="n">${signed(g, r)}</span></li>`).join('')}</ul>` : '');
  }

  // views gained per day (per hour today), stacked by channel, or by platform when one channel is picked
  function growth() {
    const r = state.an.r, cs = scopeChs(), pls = selPls(), rows = periods('views', r, 'day', cs, pls), byCh = eff(cs, pls) === 'ch';
    const parts = byCh ? cs.map((c) => [CC[c], c, NAMES[c]]) : pls.map((p) => [PC[p], p]);
    $('#ov-growth-title').textContent = r === 'today' ? 'Views by hour' : 'Views by day';
    $('#ov-growth-head').innerHTML = `<b>${signed(rows.reduce((s, x) => s + x.total, 0))}</b>views`;
    legend($('#ov-growth-legend'), parts.map(([cls, k, name]) => [cls, name || k]));
    vbars($('#ov-growth'), rows.map((x) => { const y = { ...x, by: byCh ? x.ch : x.by }; return { ...y, tip: ptip(y, parts) }; }), { parts, aria: 'Views gained per period', empty: 'No readings for this range yet.' });
  }

  function platformSplit() {   // one row an account with its platforms as the segments, or one row a platform with the accounts
    const r = state.an.r, cs = scopeChs(), sel = selPls(), byCh = cs.length < 2 || (sel.length > 1 && state.an.by !== 'pl');
    $('#ov-split-title').textContent = byCh ? 'Views by account' : 'Views by platform';
    legend($('#ov-split-legend'), byCh ? sel.map((p) => [PC[p], p]) : cs.map((c) => [CC[c], NAMES[c]]));
    const row = (dot, name, items) => { const tot = items.reduce((s, x) => s + x.v, 0);
      if (!tot) return `<div class="splitrow"><div class="head"><span><span class="dot ${dot}"></span>${name}</span></div><p class="empty">No views in this range.</p></div>`;
      return `<div class="splitrow"><div class="head"><span><span class="dot ${dot}"></span>${name}</span><span>${signed(tot)}</span></div>
        <div class="split">${items.filter((x) => x.v).map((x) => `<span class="${x.cls}" style="width:${100 * x.v / tot}%" data-tip="${tipId(`<b>${name}</b>${trow(x.cls, x.name, fmt(x.v) + ` (${Math.round(100 * x.v / tot)}%)`)}`)}"></span>`).join('')}</div>
        <div class="splitlab">${items.map((x) => `<a href="${esc(x.href)}"><span class="dot ${x.cls}"></span>${x.name} ${fmt(x.v)} · ${Math.round(100 * x.v / tot)}%</a>`).join('')}</div></div>`; };
    $('#ov-split').innerHTML = byCh
      ? cs.map((c) => { const pls = sel.filter((p) => plOf(c).includes(p)), G = gained('views', r, [c], pls); return row(CC[c], NAMES[c], pls.map((p) => ({ cls: PC[p], name: p, v: Math.max(0, G.by[p] || 0), href: link('analytics', { p, f: 'platforms' }, c) }))); }).join('')
      : sel.map((p) => row(PC[p], p, cs.filter((c) => plOf(c).includes(p)).map((c) => ({ cls: CC[c], name: NAMES[c], v: Math.max(0, gained('views', r, [c], [p]).by[p] || 0), href: link('analytics', { p, f: 'platforms' }, c) })))).join('');
  }

  // ---------- sortable tables ----------
  // One mechanism for every table: sortTables() runs after each render, turns each header into a button and puts the rows in the order picked
  // for that table (tsort, kept while the page is open). A cell sorts by its data-s value if it has one, else by the text shown; blanks and
  // dashes go last both ways; footers stay put. A table may name its present order (data-def="column:direction"), and show only its first
  // rows after sorting all of them (data-lim). A header whose words change with the filters carries a fixed name in data-c.
  const tsort = {};   // table (the id of the element around it) -> { k: column, d: 1 | -1 }
  const colKey = (th) => th.dataset.c || th.textContent.trim();
  const cellVal = (td) => {   // null for a blank, a number where the value is one (counts, %, 0:27, 1.2K, ISO dates), else its text
    if (!td) return null;
    let t = td.dataset.s; if (t == null) { const x = td.cloneNode(true); x.querySelectorAll('small, svg').forEach((e) => e.remove()); t = x.textContent; }
    t = t.trim(); if (!t || /^[–—-]$/.test(t)) return null;
    if (/^\d{4}-\d\d-\d\d(T|$)/.test(t)) { const n = Date.parse(t); if (!Number.isNaN(n)) return n; }
    const clock = /^(?:(\d+):)?(\d+):(\d\d)$/.exec(t); if (clock) return (+clock[1] || 0) * 3600 + +clock[2] * 60 + +clock[3];
    const m = /^([+\-−]?)([\d,]*\.?\d+)\s*([kmb%×]?)$/i.exec(t); if (!m) return t;
    return (m[1] && m[1] !== '+' ? -1 : 1) * parseFloat(m[2].replace(/,/g, '')) * ({ k: 1e3, m: 1e6, b: 1e9 }[m[3].toLowerCase()] || 1);
  };
  const tableId = (t) => t.parentElement.closest('[id]').id;
  function tableSort(t) {   // the order in force: the one picked, if its column is still shown, else the table's own
    const ths = [...t.tHead.rows[0].cells], picked = tsort[tableId(t)], def = (t.dataset.def || '').split(':'), at = (k) => ths.findIndex((th) => colKey(th) === k);
    if (picked && at(picked.k) >= 0) return { i: at(picked.k), d: picked.d, picked: true };
    return { i: def[0] ? at(def[0]) : -1, d: +def[1] || -1 };
  }
  function sortTable(t) {
    const body = t.tBodies[0], rows = [...body.rows], ths = [...t.tHead.rows[0].cells];
    ths.forEach((th) => { if (th.querySelector('.thb')) return; th.dataset.c = colKey(th);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'thb'; [...th.childNodes].filter((n) => !(n.classList && n.classList.contains('ibtn'))).forEach((n) => b.appendChild(n)); th.prepend(b); });
    rows.forEach((tr, i) => { if (tr._i == null) tr._i = i; });
    const o = tableSort(t);
    ths.forEach((th, i) => { if (i === o.i) th.setAttribute('aria-sort', o.d < 0 ? 'descending' : 'ascending'); else th.removeAttribute('aria-sort'); });
    if (o.i >= 0 && (o.picked || t.dataset.lim)) {
      const val = new Map(rows.map((tr) => [tr, cellVal(tr.cells[o.i])]));
      rows.sort((x, y) => { const a = val.get(x), b = val.get(y); if (a == null || b == null) return (a == null) - (b == null) || x._i - y._i;
        const r = typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'en', { numeric: true, sensitivity: 'base' }); return r * o.d || x._i - y._i; });
      body.append(...rows);
    }
    const lim = +t.dataset.lim || Infinity; rows.forEach((tr, i) => { tr.hidden = i >= lim; });
  }
  const VCOL = { posted: 'new', views: 'views', likes: 'likes', stayed: 'stayed' };   // the Videos headers that are also in its dropdown
  function sortTables() {
    $$('#main table').forEach((t) => { if (t.tHead && t.tBodies[0]) sortTable(t); });
    const vt = $('#vtab table'); $('#vsort').value = vt && tableSort(vt).picked ? 'col' : state.vq.sort;
  }
  document.addEventListener('click', (e) => {
    const th = e.target.closest && e.target.closest('#main thead th'); if (!th || !th.querySelector('.thb') || e.target.closest('.ibtn')) return;
    const t = th.closest('table'), id = tableId(t), i = th.cellIndex, now = tableSort(t);
    const kinds = [...t.tBodies[0].rows].map((tr) => cellVal(tr.cells[i])).filter((v) => v != null), first = kinds.some((v) => typeof v === 'string') ? 1 : -1;   // numbers and dates: largest first; text: A to Z
    const k = colKey(th), d = now.i === i ? -now.d : first;
    if (id === 'vtab' && d < 0 && VCOL[k]) { delete tsort.vtab; state.vq.sort = VCOL[k]; saveAn(); apply(); const again = $(`#vtab th[data-c="${k}"] .thb`); if (again) again.focus({ preventScroll: true }); return; }   // the same order as a dropdown choice: make it that choice
    tsort[id] = { k, d }; sortTables();
  });

  // ---------- Videos ----------
  const VSORT = { new: 'Newest first', views: 'Most viewed', likes: 'Most liked', likerate: 'Likes per 1,000 views', stayed: 'Best stayed to watch' };
  function renderVideos() {
    const q = state.vq, pl = state.an.p, r = state.an.r;
    $('#vsort').value = VSORT[q.sort] ? q.sort : 'new';
    let vs = vids().filter((v) => pl === 'all' || v[pl]);
    const val = (v) => vGain(v, pl, r);   // views in the range, on the platform picked
    const lk = (v) => likesOf(v, pl === 'all' ? null : pl);
    const cmp = { views: (a, b) => val(b) - val(a), likes: (a, b) => lk(b) - lk(a), likerate: (a, b) => (likeRate(b) ?? -1) - (likeRate(a) ?? -1), stayed: (a, b) => (b.stayed ?? -1) - (a.stayed ?? -1) }[q.sort] || ((a, b) => b.published.localeCompare(a.published));
    vs.sort(cmp);
    $('#vcount').textContent = `${vs.length} video${vs.length === 1 ? '' : 's'}`;
    const tableView = q.lay === 'table';
    document.querySelectorAll('#vview button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.v === 'table') === tableView)));
    $('#vgrid').hidden = tableView; $('#vtab').hidden = !tableView;
    if (tableView) {
      const cols = pl === 'all' ? PL.filter((p) => vs.some((v) => v[p])) : [];
      const cell = (v, p) => { const x = v[p]; if (!x) return '<td class="n pcol z">–</td>'; const u = safe(x.url); return `<td class="n pcol">${u ? `<a href="${esc(u)}" target="_blank" rel="noopener" title="Open on ${p}">${fmt(x.views)}</a>` : fmt(x.views)}</td>`; };
      const head = (pl === 'all' ? 'Views' : pl + ' views') + (r === 'all' ? '' : ', ' + rangeWord(r));
      const def = { new: 'posted', views: 'views', likes: 'likes', stayed: 'stayed' }[q.sort];
      $('#vtab').innerHTML = vs.length ? `<table class="dt vt"${def ? ` data-def="${def}:-1"` : ''}><thead><tr><th data-c="title">Video</th><th class="vwhen" data-c="posted">Posted</th>${cols.map((p) => `<th class="n pcol" data-c="${p}"><span class="dot ${PC[p]}"></span> ${ABBR[p]}</th>`).join('')}<th class="n" data-c="views">${head}</th><th class="n vlk" data-c="likes">Likes</th><th class="n vst" data-c="stayed">Stayed</th></tr></thead><tbody>${vs.map((v) => `<tr><td class="t" data-s="${esc(noEmoji(v.title))}"><a href="${vhref(v)}" title="${esc(v.title)}">${spotThumb(v, 'vt-img')}<span class="vt-tt"><span class="vt-title">${esc(noEmoji(v.title))}</span><span class="vt-sub"><span class="dot ${CC[v.channel]}"></span>${NAMES[v.channel]}${v.paid ? ' · paid views' : ''}<span class="vt-ago"> · ${ago(v.published)}</span></span></span></a></td><td class="vwhen" data-s="${esc(v.published)}">${esc(when(v.published))}</td>${cols.map((p) => cell(v, p)).join('')}<td class="n"><b>${signed(val(v))}</b></td><td class="n vlk">${fmt(lk(v))}</td><td class="n vst" data-s="${v.stayed ?? ''}">${v.stayed != null ? Math.round(v.stayed) + '%' : '<span class="z">–</span>'}</td></tr>`).join('')}</tbody></table>` : '<p class="empty">No videos match.</p>';
      $('#vgrid').innerHTML = ''; return;
    }
    $('#vtab').innerHTML = '';
    $('#vgrid').innerHTML = vs.map((v) => {
      const id = ytId(v), lr = likeRate(v);
      const chip = (p) => { const x = v[p]; if (!x) return plOf(v.channel).includes(p) ? `<span class="pc none"><span class="dot ${PC[p]}"></span>${p} –</span>` : '';
        const u = safe(x.url); return u ? `<a class="pc" href="${esc(u)}" target="_blank" rel="noopener" title="Open on ${p}"><span class="dot ${PC[p]}"></span>${p} ${fmt(x.views)} <span class="arrow">↗</span></a>` : `<span class="pc"><span class="dot ${PC[p]}"></span>${p} ${fmt(x.views)}</span>`; };
      const big = q.sort === 'likes' ? [fmt(lk(v)), 'likes'] : q.sort === 'likerate' ? [lr == null ? '–' : lr.toFixed(1), 'likes per 1,000 views'] : [signed(val(v)), (pl === 'all' ? 'views' : pl + ' views') + (r === 'all' ? '' : ', ' + rangeWord(r))];
      return `<article class="vcard"><a class="vthumb" href="${vhref(v)}" aria-label="Numbers for ${esc(v.title)}"><span class="ph">${esc(noEmoji(v.title))}</span>${thumb(id)}
          <span class="chtag"><span class="dot ${CC[v.channel]}"></span>${(innerWidth < 640 ? SHORT : NAMES)[v.channel]}</span>${v.lengthS ? `<span class="len">${mmss(v.lengthS)}</span>` : ''}</a>
        <div class="vbody"><h3 class="vtitle"><a href="${vhref(v)}">${esc(v.title)}</a>${v.paid ? '<span class="tag">paid views</span>' : ''}</h3>
          <div class="vmeta">${esc(when(v.published))} · ${ago(v.published)}</div>
          <div class="vtotal"><strong>${big[0]}</strong><span>${big[1]}</span></div>
          <div class="split" aria-hidden="true">${PL.filter((p) => v[p] && v[p].views).map((p) => `<span class="${PC[p]}" style="width:${100 * v[p].views / (v.total || 1)}%"></span>`).join('')}</div>
          <div class="vstats">${q.sort === 'likes' || q.sort === 'likerate' ? `<span>Views <b>${fmt(v.total)}</b></span>` : `<span>Likes <b>${fmt(likesOf(v))}</b></span>`}${v.stayed != null ? `<span>Stayed <b>${Math.round(v.stayed)}%</b></span>` : ''}${v.watched ? `<span>Watched <b>${mmss(v.watched)}</b></span>` : ''}</div>
          <div class="pcs">${PL.map(chip).join('')}</div></div></article>`;
    }).join('') || '<p class="empty">No videos match.</p>';
  }

  // ---------- Analytics ----------
  const SECTIONS = ['watch', 'length', 'hours'];
  const showAll = new Set();   // lists opened past their first rows (until the page reloads)
  const vval = (v, p) => p === 'all' ? v.total : ((v[p] && v[p].views) || 0);

  function renderAnalytics() {
    const q = state.an, r = q.r, all = r === 'all', cs = scopeChs(), pls = selPls(), parts = pls.map((p) => [PC[p], p]), start = rangeStart(r);
    const vs = vids().filter((v) => pls.some((p) => v[p])), org = vs.filter((v) => !v.paid), per = r === 'today' ? 'by hour' : q.g === 'week' ? 'by week' : 'by day';
    const cparts0 = cs.map((c) => [CC[c], c, NAMES[c]]), vch = q.g !== 'video' && eff(cs, pls) === 'ch', lch = q.g !== 'video' && eff(cs, pls) === 'ch', fch = eff(cs, pls) === 'ch';
    legend($('#an-card-views .legend'), (vch ? cparts0 : parts).map(([cls, k, name]) => [cls, name || k])); legend($('#an-card-likes .legend'), (lch ? cparts0 : parts).map(([cls, k, name]) => [cls, name || k]));
    const head = (id, title, n, unit) => { $(`#an-${id}-title`).textContent = title; $(`#an-${id}-head`).innerHTML = `<b>${n}</b>${unit}`; };
    // --- views and likes ---
    if (q.g === 'video') {
      const lk = (v) => likesOf(v, q.p === 'all' ? null : q.p);
      const byV = org.map((v) => ({ v, n: vGain(v, q.p, r) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
      head('views', 'Views by video', signed(byV.reduce((s, x) => s + x.n, 0)), 'views');
      hbars($('#an-views'), byV.slice(0, 10).map(({ v, n }) => ({ label: noEmoji(v.title), ch: CC[v.channel], value: n, parts: pls.map((p) => [PC[p], vGain(v, p, r)]), tip: videoTip(v), href: vhref(v) })), { empty: 'No views in this range.' });
      const byL = org.filter((v) => v.day >= start && lk(v) > 0).sort((a, b) => lk(b) - lk(a));
      head('likes', all ? 'Likes by video' : 'Likes by video posted in the range', fmt(byL.reduce((s, v) => s + lk(v), 0)), 'likes');
      hbars($('#an-likes'), byL.slice(0, 10).map((v) => ({ label: noEmoji(v.title), ch: CC[v.channel], value: lk(v), parts: pls.map((p) => [PC[p], likesOf(v, p)]), tip: videoTip(v, trow('', 'Likes', fmt(likesOf(v)))), href: vhref(v) })), { empty: 'No likes in this range.' });
    } else {
      const vr = periods('views', r, q.g, cs, pls), lr = periods('likes', r, q.g, cs, pls);
      head('views', `Views ${per}`, signed(vr.reduce((s, x) => s + x.total, 0)), 'views');
      vbars($('#an-views'), vr.map((x) => { const y = vch ? { ...x, by: x.ch } : x; return { ...y, tip: ptip(y, vch ? cparts0 : parts) }; }), { parts: vch ? cparts0 : parts, aria: 'Views gained per period', empty: 'No readings for this range yet.' });
      head('likes', `Likes ${per}`, signed(lr.reduce((s, x) => s + x.total, 0)), 'likes');
      vbars($('#an-likes'), lr.map((x) => { const y = lch ? { ...x, by: x.ch } : x; return { ...y, tip: ptip(y, lch ? cparts0 : parts) }; }), { parts: lch ? cparts0 : parts, aria: 'Likes gained per period', empty: 'No likes readings for this range yet.' });
    }
    // --- the same numbers as a table: one row per hour, day or week, newest first ---
    $('#an-card-days').hidden = q.g === 'video';
    if (q.g !== 'video') {
      const V = periods('views', r, q.g, cs, pls), key = (rows) => Object.fromEntries(rows.map((x) => [x.key, x])), L = key(periods('likes', r, q.g, cs, pls)), Fo = key(periods('followers', r, q.g, cs, pls)), n = {}, firstKey = V.length ? V[0].key : '';
      for (const v of vs) { if (v.day < start) continue; let k = r === 'today' ? String(new Date(v.published).getHours()) : q.g === 'week' ? wkey(v.day) : v.day; if (r !== 'today' && k < firstKey) k = firstKey; n[k] = (n[k] || 0) + 1; }
      const cell = (x) => `<td class="n">${x ? fmt(x) : '<span class="z">0</span>'}</td>`, tot = (f) => fmt(V.reduce((s, x) => s + (f(x) || 0), 0));
      $('#an-days-title').textContent = r === 'today' ? 'By hour' : q.g === 'week' ? 'By week' : 'By day';
      $('#an-days').innerHTML = V.length ? `<table class="dt" data-def="period:-1"><thead><tr><th data-c="period">${r === 'today' ? 'Hour' : q.g === 'week' ? 'Week' : 'Day'}</th><th class="n">Views</th>${pls.length > 1 ? pls.map((p) => `<th class="n"><span class="dot ${PC[p]}"></span> ${ABBR[p]}</th>`).join('') : ''}${cs.length > 1 ? cs.map((c) => `<th class="n" title="${NAMES[c]}"><span class="dot ${CC[c]}"></span> ${SHORT[c]}</th>`).join('') : ''}<th class="n">Likes</th><th class="n">Followers</th><th class="n">Videos</th></tr></thead><tbody>${[...V].reverse().map((x) => `<tr><td class="t" data-s="${esc(x.key)}">${esc(x.label)}${x.key === todayKey() ? ' <small>so far</small>' : ''}</td><td class="n"><b>${fmt(x.total)}</b></td>${pls.length > 1 ? pls.map((p) => cell(x.by[p])).join('') : ''}${cs.length > 1 ? cs.map((c) => cell(x.ch[c])).join('') : ''}${cell((L[x.key] || {}).total)}${cell((Fo[x.key] || {}).total)}${cell(n[x.key])}</tr>`).join('')}</tbody><tfoot><tr><td class="t">Total</td><td class="n">${tot((x) => x.total)}</td>${pls.length > 1 ? pls.map((p) => `<td class="n">${tot((x) => x.by[p])}</td>`).join('') : ''}${cs.length > 1 ? cs.map((c) => `<td class="n">${tot((x) => x.ch[c])}</td>`).join('') : ''}<td class="n">${tot((x) => (L[x.key] || {}).total)}</td><td class="n">${tot((x) => (Fo[x.key] || {}).total)}</td><td class="n">${tot((x) => n[x.key])}</td></tr></tfoot></table>` : '<p class="empty">No readings for this range yet.</p>';
    }
    // --- videos posted ---
    const inR = vs.filter((v) => v.day >= start), tgt = cs.reduce((s, c) => s + target(c), 0), wk = q.g === 'week';
    legend($('#an-card-posts .ch-legend'), r === 'today' ? [] : cs.map((c) => [CC[c], NAMES[c]]));
    if (r === 'today') {
      head('posts', 'Posted today', inR.length, `of ${tgt}`);
      $('#an-posts').innerHTML = inR.length ? `<ul class="vlist">${inR.map((v) => `<li><a href="${vhref(v)}"><span class="dot ${CC[v.channel]}"></span>${esc(noEmoji(v.title))}<span class="n">${esc(hm(v.published))} · ${fmt(v.total)}</span></a></li>`).join('')}</ul>` : '<p class="empty">Nothing posted yet today.</p>';
    } else {
      const first = r === '7d' || r === '30d' ? start : inR.map((v) => v.day).sort()[0] || todayKey(), m = new Map();
      for (let k = first; k <= todayKey(); k = addDays(k, 1)) { const kk = wk ? wkey(k) : k; if (!m.has(kk)) m.set(kk, { key: kk, by: Object.fromEntries(cs.map((c) => [c, 0])), total: 0 }); }
      for (const v of inR) { const e = m.get(wk ? wkey(v.day) : v.day); if (e) { e.by[v.channel]++; e.total++; } }
      const cparts = cs.map((c) => [CC[c], c, NAMES[c]]);
      head('posts', `Videos posted ${wk ? 'by week' : 'by day'}`, inR.length, 'videos');
      vbars($('#an-posts'), [...m.values()].map((x) => { const y = { ...x, label: (wk ? 'wk ' : '') + dlabel(x.key), head: (wk ? 'Week of ' : '') + dlabel(x.key) }; return { ...y, tip: ptip(y, cparts) }; }), { parts: cparts, ref: tgt * (wk ? 7 : 1), refLabel: `target ${tgt * (wk ? 7 : 1)}`, int: true, aria: 'Videos posted per period', empty: 'No videos posted in this range.' });
    }
    // --- followers: the day's last reading for older days, every reading for the days the Mac still holds ---
    const F = gained('followers', r, cs, pls), Fn = all ? F : gained('followers', 'all', cs, pls), h0 = (state.a.history || []).length ? dkey(state.a.history[0].t) : '9999-99-99';
    const fpts = (cs2, ps) => {   // the followers of these accounts on these platforms, added up, at every reading
      const add = (get) => { let s = null; for (const p of ps) { const x = get(p); if (x != null) s = (s || 0) + x; } return s; };
      return [...(state.a.daily || []).filter((e) => e.day >= start && e.day < h0).map((e) => { const s = add((p) => { let t = null; for (const c of cs2) { const x = (((e.last || {})[c] || {}).followers || {})[p]; if (x != null) t = (t || 0) + x; } return t; }); return s == null ? null : [+new Date(e.lastT), s]; }).filter(Boolean),
        ...series('followers', cs2, ps).filter((x) => dkey(x.t) >= start).map((x) => { const s = add((p) => x.by[p]); return s == null ? null : [x.t, s]; }).filter(Boolean)];
    };
    $('#an-followers-head').innerHTML = `<b>${fmt(Fn.total)}</b>${all ? 'followers' : signed(F.total) + ' ' + rangeWord(r)}`;
    lineChart($('#an-followers'), (fch ? cs.map((c) => ({ name: NAMES[c], cls: CC[c], pts: fpts([c], pls) })) : pls.map((p) => ({ name: p, cls: PC[p], pts: fpts(cs, [p]) }))).filter((s) => s.pts.length), { ...(r === '7d' || r === '30d' ? { x0: +new Date(rangeStart(r) + 'T00:00') } : {}), endLabels: true, xticks: timeTicks, xname: (t) => when(new Date(t).toISOString()), aria: 'Followers over time', empty: 'No follower readings for this range yet.' });
    legend($('#an-followers-legend'), fch ? cs.map((c) => [CC[c], NAMES[c], true]) : pls.map((p) => [PC[p], p, true]));
    // --- every video, the platforms, then the sections ---
    state.tvs = vs; videoTable();
    // one row an account with a column a platform, or the other way round; a single column would only repeat the total
    const rowPl = q.by === 'pl', cols = rowPl ? cs.map((c) => ({ k: c, cls: CC[c], name: SHORT[c], cs: [c] })) : pls.map((p) => ({ k: p, cls: PC[p], name: p, pls: [p] })), shown = cols.length > 1 ? cols : [];
    const prow = (name, dot, c2, p2) => { const V = gained('views', r, c2, p2), L = gained('likes', r, c2, p2), Fo = gained('followers', 'all', c2, p2), Fg = gained('followers', r, c2, p2), n = vs.filter((v) => c2.includes(v.channel) && p2.some((p) => v[p]) && v.day >= start).length;
      return `<tr><td class="t">${dot ? `<span class="dot ${dot}"></span> ` : ''}${name}</td>${shown.map((c) => { const x = gained('views', r, c.cs || c2, c.pls || p2).total; return `<td class="n">${signed(x)}<small>${V.total > 0 && x != null ? Math.round(100 * x / V.total) + '%' : ''}</small></td>`; }).join('')}<td class="n"><b>${signed(V.total)}</b></td><td class="n">${signed(L.total)}</td><td class="n">${fmt(Fo.total)}${all || !Fg.total ? '' : `<small>${signed(Fg.total)}</small>`}</td><td class="n">${V.total > 0 && Fg.total != null ? (1000 * Fg.total / V.total).toFixed(2) : '–'}</td><td class="n">${n}</td><td class="n">${n && V.total != null ? fmt(V.total / n) : '–'}</td></tr>`; };
    const prows = rowPl ? pls.map((p) => prow(p, PC[p], cs, [p])) : cs.map((c) => prow(NAMES[c], CC[c], [c], pls));
    $('#an-plat-title').textContent = rowPl ? 'By platform' : 'By account';
    $('#an-plat').innerHTML = `<table class="dt"><thead><tr><th data-c="name">${rowPl ? 'Platform' : 'Account'}</th>${shown.map((c) => `<th class="n" data-c="${c.k}"><span class="dot ${c.cls}"></span> ${c.name}</th>`).join('')}<th class="n">Views</th><th class="n">Likes</th><th class="n">Followers</th><th class="n">Followers / 1k views</th><th class="n">Videos</th><th class="n">Views / video</th></tr></thead><tbody>${prows.join('')}</tbody>${prows.length > 1 ? `<tfoot>${prow(rowPl ? 'All platforms' : 'All accounts', '', cs, pls)}</tfoot>` : ''}</table>`;
    sections(q, vs, org);
    // a drill-down asked for one chart: open its section if it has one, bring it into view and mark it for a moment
    if (state.focus) { const f = state.focus; state.focus = null; const el = $(`#an-card-${f}`) || $(`#an-sec-${f}`); if (el) { if (el.tagName === 'DETAILS') el.open = true; requestAnimationFrame(() => { el.scrollIntoView({ block: 'start' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); }); } }
  }

  // every video in scope as one table: all its rows are in the page, sortTables() orders them and shows the first 15 until Show all
  function videoTable() {
    const r = state.an.r, p = state.an.p, pls = selPls(), vs = state.tvs || [], filt = (state.vfilter || '').toLowerCase(), lk = (v) => likesOf(v, p === 'all' ? null : p);
    const cols = [   // [id, heading, cell]
      ['title', 'Video', (v) => `<td class="t"><a href="${vhref(v)}" title="${esc(v.title)}"><span class="dot ${CC[v.channel]}"></span> ${esc(noEmoji(v.title))}</a></td>`],
      ['posted', 'Posted', (v) => `<td data-s="${esc(v.published)}">${esc(tfmt(v.published, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}</td>`],
      ...(r === 'all' ? [] : [['gain', RANGES[r], (v) => `<td class="n"><b>${signed(vGain(v, p, r))}</b></td>`]]),
      ['views', r === 'all' ? 'Views' : 'All time', (v) => `<td class="n">${r === 'all' ? `<b>${fmt(vval(v, p))}</b>` : fmt(vval(v, p))}</td>`],
      ...(pls.length > 1 ? pls.map((q) => [q, ABBR[q], (v) => `<td class="n">${v[q] ? fmt(v[q].views) : '–'}</td>`]) : []),
      ['likes', 'Likes', (v) => `<td class="n">${fmt(lk(v))}</td>`],
      ['rate', 'Likes / 1k', (v) => `<td class="n" data-s="${likeRate(v) ?? ''}">${likeRate(v) == null ? '–' : likeRate(v).toFixed(1)}</td>`],
      ['stayed', 'Stayed', (v) => `<td class="n" data-s="${v.stayed ?? ''}">${v.stayed == null ? '–' : Math.round(v.stayed) + '%'}</td>`],
      ['watched', 'Avg view', (v) => `<td class="n">${mmss(v.watched)}</td>`],
      ['len', 'Length', (v) => `<td class="n">${mmss(v.lengthS)}</td>`],
    ];
    const rows = vs.filter((v) => !filt || v.title.toLowerCase().includes(filt));
    const lim = showAll.has('tbl') || filt ? 0 : 15, sum = (f) => fmt(rows.reduce((s, v) => s + Math.max(0, f(v)), 0));
    const foot = { title: `<td class="t">${rows.length} videos</td>`, posted: '<td></td>', gain: `<td class="n">${signed(rows.reduce((s, v) => s + vGain(v, p, r), 0))}</td>`, views: `<td class="n">${sum((v) => vval(v, p))}</td>`, likes: `<td class="n">${sum(lk)}</td>` };
    $('#an-table-title').textContent = `Videos (${rows.length})`;
    $('#an-table').innerHTML = rows.length ? `<table class="dt" data-def="${r === 'all' ? 'views' : 'gain'}:-1"${lim ? ` data-lim="${lim}"` : ''}><thead><tr>${cols.map((c, i) => `<th class="${i > 1 ? 'n' : ''}" data-c="${c[0]}">${c[1]}</th>`).join('')}</tr></thead><tbody>${rows.map((v) => `<tr>${cols.map((c) => c[2](v)).join('')}</tr>`).join('')}</tbody><tfoot><tr>${cols.map((c) => foot[c[0]] || (PL.includes(c[0]) ? `<td class="n">${sum((v) => (v[c[0]] && v[c[0]].views) || 0)}</td>` : '<td></td>')).join('')}</tr></tfoot></table>` : '<p class="empty">No video matches.</p>';
    $('#an-table-more').innerHTML = filt ? '' : rows.length > 15 ? (showAll.has('tbl') ? '<button type="button" class="more-btn" data-less="tbl">Show 15</button>' : `<button type="button" class="more-btn" data-more="tbl">Show all ${rows.length}</button>`) : '';
  }
  $('#vfind').addEventListener('input', (e) => { state.vfilter = e.target.value; videoTable(); sortTables(); });

  function sections(q, vs, org) {
    const open = new Set(q.o || []), pls = selPls();
    const sec = (id, title, head, body) => `<details class="card sec" id="an-sec-${id}" data-sec="${id}"${open.has(id) ? ' open' : ''}><summary><span class="st">${title}</span><span class="sh">${head}</span>${CHEV}</summary><div class="sbody">${open.has(id) ? body() : ''}</div></details>`;
    const more = (id, n, shown) => n > shown ? `<button type="button" class="more-btn" data-more="${id}">Show all ${n}</button>` : (showAll.has(id) && n > 5 ? `<button type="button" class="more-btn" data-less="${id}">Show fewer</button>` : '');
    const lim = (id, n) => showAll.has(id) ? Infinity : n;
    const st = vs.filter((v) => v.stayed != null), stAvg = st.length ? st.reduce((s, v) => s + v.stayed, 0) / st.length : null, av = vs.filter((v) => v.watched && v.lengthS);
    const lk = org.filter((v) => v.lengthS && v.hours > 6), shrt = lk.filter((v) => v.lengthS <= 50), lng = lk.filter((v) => v.lengthS > 60);
    // views in the first 48 hours on the platforms picked: each reading holds [hours, YouTube, TikTok, Instagram, Facebook]; a platform keeps its last value until its next reading
    const idx = pls.map((p) => PL.indexOf(p) + 1), curves = state.a.curves || {}, early = [];
    for (const v of org) { const c = curves[v.channel + ':' + v.key]; if (!c) continue; const last = {}, pts = [[0, 0]];
      for (const x of c) { if (x[0] > 48) break; let any = false; for (const i of idx) if (x[i] != null) { last[i] = x[i]; any = true; } if (any) pts.push([x[0], idx.reduce((s, i) => s + (last[i] || 0), 0)]); }
      if (pts.length >= 3) early.push({ v, pts }); }
    const at6 = (e) => { const p = e.pts.filter((x) => x[0] <= 6).pop(); return p ? p[1] : 0; }; early.sort((a, b) => at6(b) - at6(a));
    const where = state.an.p === 'all' ? 'all platforms' : state.an.p;
    $('#an-sections').innerHTML = [
      sec('hours', 'First 48 hours', early.length ? `${where} · fastest 6 h: ${esc(trunc(noEmoji(early[0].v.title), 28))} ${short(at6(early[0]))}` : 'No readings yet', () => `<div class="legend" id="an-early-legend"></div><div class="chart" id="an-early"></div>`),
      sec('watch', 'Watch-through', stAvg != null ? `YouTube only · stayed ${Math.round(stAvg)}% on average · ${st.filter((v) => v.stayed >= GOOD).length} of ${st.length} at ${GOOD}%+` : 'YouTube only · no Studio numbers yet', () => `<h3 class="subh">Stayed to watch</h3><div class="chart" id="an-stayed"></div>${more('stayed', st.length, Math.min(st.length, lim('stayed', 10)))}
        <h3 class="subh">Average view against length</h3><div class="chart" id="an-avd"></div>${more('avd', av.length, Math.min(av.length, lim('avd', 10)))}`),
      sec('length', 'Length', shrt.length && lng.length ? `50 s or less: median ${short(median(shrt.map((v) => v.total)))} · over 1 min: ${short(median(lng.map((v) => v.total)))}` : `${lk.length} videos with a known length`, () => `<div class="legend ch-legend"></div><div class="chart" id="an-len"></div>`),
    ].join('');
    $$('#an-sections .ch-legend').forEach((e) => legend(e, scopeChs().map((c) => [CC[c], NAMES[c]])));
    if (open.has('watch')) {
      const s2 = [...st].sort((a, b) => b.stayed - a.stayed);
      hbars($('#an-stayed'), s2.slice(0, lim('stayed', 10)).map((v) => ({ label: noEmoji(v.title), ch: CC[v.channel], value: v.stayed, valueLabel: Math.round(v.stayed) + '%', parts: [[CC[v.channel], v.stayed]], href: vhref(v), tip: `<b>${esc(v.title)}</b>${trow(CC[v.channel], 'Stayed to watch', Math.round(v.stayed) + '%')}${trow('yt', 'YouTube views', fmt(v.YouTube.views))}` })), { max: 100, ref: GOOD, refLabel: `${GOOD}%`, aria: 'Stayed to watch per video', empty: 'No YouTube Studio numbers for these videos.' });
      const a2 = av.map((v) => ({ v, pct: 100 * v.watched / v.lengthS })).sort((a, b) => b.pct - a.pct), amax = Math.max(1, ...a2.map((x) => Math.max(x.v.lengthS, x.v.watched)));
      hbars($('#an-avd'), a2.slice(0, lim('avd', 10)).map(({ v, pct }) => ({ label: noEmoji(v.title), ch: CC[v.channel], value: v.watched, length: v.lengthS, valueLabel: `${Math.round(pct)}%`, parts: [[CC[v.channel], v.watched]], href: vhref(v), tip: `<b>${esc(v.title)}</b>${trow(CC[v.channel], 'Average view', mmss(v.watched))}${trow('', 'Length', mmss(v.lengthS))}` })), { max: amax, track: (r) => r.length, valW: 48, aria: 'Average view against length', empty: 'No video has both a length and an average view yet.' });
    }
    if (open.has('length')) lengthScatter(org);
    if (open.has('hours')) {
      legend($('#an-early-legend'), [...new Set(early.map((e) => e.v.channel))].map((c) => [CC[c], NAMES[c], true]));
      lineChart($('#an-early'), early.map((e, i) => ({ name: e.v.title, label: i < 3 ? noEmoji(e.v.title) : false, cls: CC[e.v.channel], pts: e.pts, w: i < 3 ? 2.2 : 1.4, faint: i >= 3, href: vhref(e.v) })),
        { x0: 0, x1: Math.min(48, Math.max(6, ...early.flatMap((e) => e.pts.map((p) => p[0])))), endLabels: true, endDots: false, mode: 'nearest', xname: (h) => `${h < 1 ? Math.round(h * 60) + ' min' : h.toFixed(1) + ' h'} after posting`,
          xticks: (a, b) => [0, 6, 12, 24, 36, 48].filter((h) => h <= b).map((h) => [h, h + 'h']), aria: 'Views in the first 48 hours', empty: 'No hour-by-hour readings on this platform yet.' });
    }
  }
  // sections: remember which are open (in the address and in this browser); "show all" buttons
  document.addEventListener('toggle', (e) => {
    const d = e.target; if (!d.matches || !d.matches('details.sec')) return;
    const o = new Set(state.an.o || []); const had = o.has(d.dataset.sec); if (d.open === had) return;
    if (d.open) o.add(d.dataset.sec); else o.delete(d.dataset.sec);
    state.an.o = SECTIONS.filter((s) => o.has(s)); saveAn(); history.replaceState(null, '', canonical()); draw();
  }, true);
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-more],[data-less]'); if (!b) return;
    if (b.dataset.more) showAll.add(b.dataset.more); else showAll.delete(b.dataset.less); if ((b.dataset.more || b.dataset.less) === 'tbl') { videoTable(); sortTables(); } else draw();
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
          ${med ? `<p class="hint">${v.total >= med ? `${(v.total / med).toFixed(1)}×` : `${Math.round(100 * v.total / med)}% of`} the channel median (${fmt(med)}).</p>` : ''}
          <div class="scroll"><table><thead><tr><th>Platform</th><th class="n">Views</th><th class="n">Likes</th><th class="n">Comments</th><th class="n">Post</th></tr></thead><tbody>${pls.map(row).join('')}</tbody></table></div></div></section>
      <section class="card"><div class="card-head"><div><h2>Views in its first hours</h2></div></div><div class="legend" id="vd-legend"></div><div class="chart" id="vd-curve"></div></section>`;
    const c2 = (state.a.curves || {})[v.channel + ':' + v.key] || [], ser = pls.map((p) => { const i = PL.indexOf(p) + 1; return { name: p, cls: PC[p], pts: c2.filter((x) => x[i] != null).map((x) => [x[0], x[i]]) }; }).filter((s) => s.pts.length >= 2);
    legend($('#vd-legend'), ser.map((s) => [s.cls, s.name, true]));
    lineChart($('#vd-curve'), ser, { x0: 0, x1: Math.max(1, ...ser.flatMap((s) => s.pts.map((p) => p[0]))), endLabels: true, xticks: (a, b) => [0, 1, 2, 3, 6, 12, 24, 36, 48, 72].filter((h) => h <= b && (b < 12 || h >= 6 || h === 0)).map((h) => [h, h + 'h']), xname: (h) => `${h < 1 ? Math.round(h * 60) + ' min' : h.toFixed(1) + ' h'} after posting`, aria: 'Views in the first hours', empty: v.hours > 72 ? 'This video went out before the Mac kept hour-by-hour readings.' : 'Not enough readings yet; they come every 15 minutes.' });
  }

  // ---------- Monetization ----------
  // What each platform asks before it pays, and how far each account is. The thresholds were read on MONEY_READ (the Social repo's
  // notes/monetization-2026-12-21.md has the sources); "official: false" marks a figure only third-party pages gave. A requirement is
  // followers now (f), views gained in the last N days (v), videos posted in the last N days (n) or a number the public counts
  // cannot show (x); "or: true" makes it an alternative to the one before it. The counts are public views: the platforms count
  // only "qualified" views, so every views bar is an upper bound.
  const MONEY_READ = '2026-12-21';
  const MONEY = {
    YouTube: [
      { name: 'Partner Program', pays: 'Share of Shorts ad revenue', src: 'https://support.google.com/youtube/answer/72851', main: true, rule: 'subscribers, plus one of the two view rules',
        reqs: [{ k: 'f', label: 'Subscribers', sl: 'subscribers', need: 1000 }, { k: 'v', days: 90, label: 'Shorts views, last 90 days', sl: 'Shorts views', need: 10e6 }, { k: 'x', or: true, label: 'Watch hours on long videos, last 12 months', need: 4000, why: 'Shorts do not count toward these' }],
        then: 'apply in YouTube Studio. The review takes about a month.', also: 'Applying from Feb 1, 2027 needs 20M Shorts views. No strikes, 2-step verification, AdSense.' },
      { name: 'Fan funding tier', pays: 'Memberships, Super Thanks, Shopping. No ad revenue', src: 'https://support.google.com/youtube/answer/13429240', rule: 'subscribers and uploads, plus one of the two view rules',
        reqs: [{ k: 'f', label: 'Subscribers', sl: 'subscribers', need: 500 }, { k: 'n', days: 90, label: 'Public uploads, last 90 days', sl: 'uploads', need: 3 }, { k: 'v', days: 90, label: 'Shorts views, last 90 days', sl: 'Shorts views', need: 3e6 }, { k: 'x', or: true, label: 'Watch hours on long videos, last 12 months', need: 3000, why: 'Shorts do not count toward these' }],
        then: 'apply in YouTube Studio.' },
    ],
    TikTok: [
      { name: 'Creator Rewards', pays: 'Per qualified view, only on videos over 1 minute', src: 'https://newsroom.tiktok.com/introducing-the-new-creator-rewards-program', main: true,
        reqs: [{ k: 'f', label: 'Followers', sl: 'followers', need: 10000 }, { k: 'v', days: 30, label: 'Views, last 30 days', sl: 'views', need: 100000 }, { k: 'n', days: 30, minS: 61, label: 'Videos over 1 minute, last 30 days', sl: 'videos over 1 minute', need: 1 }],
        then: 'apply in the TikTok app. Only videos posted after joining earn.', also: 'Age 18+, personal account.' },
      { name: 'LIVE subscription and gifts', pays: 'Live streams only', src: 'https://newsroom.tiktok.com/new-ways-for-creators-to-build-their-community-and-be-rewarded-with-live-subscription', official: false,
        reqs: [{ k: 'f', label: 'Followers', sl: 'followers', need: 1000 }] },
    ],
    Instagram: [
      { name: 'Gifts on Reels', pays: 'Viewers send Stars, about 1 cent each', src: 'https://creators.instagram.com/earn-money', main: true, official: false,
        reqs: [{ k: 'f', label: 'Followers', sl: 'followers', need: 500 }], also: 'Professional account, age 18+.' },
      { name: 'Subscriptions', pays: 'Monthly fee from followers', src: 'https://creators.instagram.com/earn-money', official: false, reqs: [{ k: 'f', label: 'Followers', sl: 'followers', need: 10000 }] },
      { name: 'Bonuses', pays: 'Pay for reel performance', src: 'https://creators.instagram.com/earn-money', invite: true, reqs: [], also: 'No open ad revenue share on Reels.' },
    ],
    Facebook: [
      { name: 'Content Monetization', pays: 'Per qualified view on reels, photos and text', src: 'https://creators.facebook.com/blog/new-tips-to-help-you-earn-on-facebook-content-monetization', invite: true, reqs: [],
        also: 'No published threshold. "Notify me" was pressed on the first three Pages on Dec 21, 2026 (Human in the Loop joined later): Facebook says when a Page can join.' },
      { name: 'Stars', pays: 'Viewers send Stars, 1 cent each', src: 'https://creators.facebook.com/tools/stars', main: true, reqs: [{ k: 'f', label: 'Followers, held 30 days in a row', sl: 'followers', need: 500 }], then: 'access follows within about 2 days.', also: "Read on the Page's own dashboard." },
      { name: 'Subscriptions', pays: 'Monthly fee from followers', src: 'https://creators.facebook.com/tools/subscriptions', reqs: [{ k: 'f', label: 'Followers', sl: 'followers', need: 5000 }], also: "Age 18+. Read on the Page's own dashboard." },
      { name: 'Creator Fast Track', pays: '$1,000 a month for three months', src: 'https://about.fb.com/news/2026/03/creator-fast-track-grow-your-audience-earn-money-on-facebook/', reqs: [{ k: 'f', label: 'Followers', sl: 'followers', need: 100000 }] },
    ],
  };
  // behind each platform's info button: how it pays, what has to be true, what to do then, and what our bars cannot see
  const MINFO = {
    YouTube: [['Pays', 'A share of the ad money from the Shorts feed, pooled and split by views. Also Premium and memberships.'],
      ['Needs', '1,000 subscribers, plus one of two: 10M Shorts views in 90 days, or 4,000 watch hours on long videos in 12 months. Shorts watch time does not count toward the hours.'],
      ['Then', 'Apply in YouTube Studio. YouTube reviews the whole channel, in about a month. A rejected channel can apply again after 30 days.'],
      ['Feb 1, 2027', 'New applicants need 20M Shorts views or 8,000 hours. Members keep Shorts ad pay only while they hold 10M Shorts views per 90 days.'],
      ['Counts', 'Public Shorts watched in the Shorts feed. Our bar uses all public views, so it reads high.'],
      ['Watch for', 'Mass-produced or template AI videos are not eligible. Made-for-kids videos can get limited or no ads.']],
    TikTok: [['Pays', 'Creator Rewards pays per qualified view, only on videos over 1 minute posted after joining. TikTok publishes no rate; third-party pages say $0.40 to $1.00 per 1,000.'],
      ['Needs', 'All of: 10,000 followers, 100,000 views in the last 30 days, age 18+, a personal account in good standing.'],
      ['Then', 'Apply in the TikTok app.'],
      ['Counts', 'Qualified views are For You views that pass a watch-time bar TikTok does not publish. Our bar uses all views.']],
    Instagram: [['Pays', 'No open ad revenue share on Reels. Gifts: viewers send Stars on a reel. Subscriptions: followers pay monthly. Bonuses: invite only.'],
      ['Needs', 'Gifts: 500 followers. Subscriptions: 10,000 followers. Both: a professional account and age 18+.'],
      ['Source', "These figures are from third-party pages; Instagram's help pages did not load on Dec 21."]],
    Facebook: [['Pays', 'Content Monetization pays per qualified view on reels, photos and text posts.'],
      ['Needs', 'An invitation. No threshold is published. "Notify me" was pressed on each Page on Dec 21, 2026, so Facebook says when a Page can join.'],
      ['Also open', 'Stars: 500 followers held 30 days in a row. Subscriptions: 5,000 followers. Both read on the dashboard of each Page. Creator Fast Track: $1,000 a month for three months at 100,000 followers, for creators new to Facebook.']],
  };
  const sinceKey = (days) => addDays(todayKey(), 1 - days);
  function moneyReq(c, pl, q) {   // one requirement for one account: the value now, the share done, and the pace line under the bar
    let val = null, pace = '';
    if (q.k === 'x') return { ...q, val: null, done: null, pace: q.why || '' };
    if (q.k === 'n') val = vids(c).filter((v) => v[pl] && !v.paid && v.day >= sinceKey(q.days) && (!q.minS || (v.lengthS || 0) >= q.minS)).length;
    else {
      const metric = q.k === 'f' ? 'followers' : 'views', now = lastOf(metric, c), base = q.k === 'v' ? lastOf(metric, c, sinceKey(q.days)) : null;
      if (now && now[pl] != null) val = now[pl] - ((base && base[pl]) || 0);
      const week = gained(metric, '7d', [c], [pl]).by[pl], perDay = week == null ? null : week / 7;
      if (val != null && val < q.need && perDay != null) {
        if (q.k === 'v') pace = `${short(Math.max(0, perDay))} a day this week · needs ${short(q.need / q.days)} a day`;
        else if (perDay <= 0) pace = 'No gain this week';
        else { const d = (q.need - val) / perDay; pace = `+${perDay < 10 ? perDay.toFixed(1) : Math.round(perDay)} a day this week · ${d > 730 ? 'over 2 years at this pace' : 'reaches it ' + tfmt(Date.now() + d * 864e5, { month: 'short', year: 'numeric' })}`; }
      }
    }
    return { ...q, val, done: val == null ? null : Math.min(1, val / q.need), pace };
  }
  const big = (n) => n >= 1e6 ? short(n) : fmt(n);   // a threshold: 10M, but 10,000 in full
  const pct = (x) => x == null ? '–' : x >= 1 ? 'Met' : x >= 0.1 ? Math.round(100 * x) + '%' : x >= 0.001 ? (100 * x).toFixed(1) + '%' : x > 0 ? '<0.1%' : '0%';
  function moneyProg(c, pl, g) {   // a program for one account. Alternatives count as their best one; the requirement furthest from done sets the program's share
    const reqs = g.reqs.map((q) => moneyReq(c, pl, q)), groups = [];
    for (const q of reqs) { if (q.or && groups.length) groups[groups.length - 1].push(q); else groups.push([q]); }
    const best = groups.map((gr) => gr.filter((q) => q.done != null).sort((a, b) => b.done - a.done)[0]).filter(Boolean), limit = best.slice().sort((a, b) => a.done - b.done)[0] || null;
    return { ...g, reqs, limit, done: limit ? limit.done : null, met: !g.invite && !!limit && limit.done >= 1 };
  }
  const meter = (cls, x) => `<div class="meter"><span class="${cls}" style="width:${Math.max(0, Math.min(100, 100 * (x || 0)))}%"></span></div>`;
  const TICK = '<svg class="mtick" viewBox="0 0 24 24" role="img" aria-label="Met"><circle cx="12" cy="12" r="11"/><path d="M7 12.5l3.3 3.3L17 9"/></svg>', TODO = '<span class="mtodo" aria-hidden="true"></span>';
  const IBTN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.2v.6"/></svg>';
  const openInfo = new Set();   // the info panels left open: "t|YouTube" under the table, "<channel>|<platform>" in a card
  function renderMoney() {
    const cs = scopeChs(), pcols = selPls(), cells = [], both = cs.length > 1 && pcols.length > 1;
    const group = both ? state.an.by : pcols.length < 2 && cs.length > 1 ? 'pl' : 'ch';   // one card an account, or one card a platform
    const ibtn = (key, pl) => `<button type="button" class="ibtn" data-info="${key}" aria-expanded="${openInfo.has(key)}" aria-label="How ${pl} pays" title="How ${pl} pays">${IBTN}</button>`;
    const info = (key, pl, title) => openInfo.has(key) ? `<dl class="minfo">${title ? `<dt class="h"><span class="dot ${PC[pl]}"></span> ${pl}</dt><dd class="h"></dd>` : ''}${MINFO[pl].map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '';
    // the table: one row an account, one column a platform, each cell the platform's first open program. An account's name narrows the tab to it.
    const chLink = (c) => link('money', {}, state.ch === c ? 'all' : c);
    $('#mn-matrix').innerHTML = `<table class="mtable"><thead><tr><th>Account</th>${pcols.map((pl) => `<th data-c="${pl}"><span class="dot ${PC[pl]}"></span> <span class="mh-l">${pl} · ${esc(MONEY[pl].find((x) => x.main).name)}</span><span class="mh-s">${ABBR[pl]}</span>${ibtn('t|' + pl, pl)}</th>`).join('')}</tr></thead><tbody>${cs.map((c) => `<tr><td class="t"><a href="${esc(chLink(c))}" title="${state.ch === c ? 'Show every account' : 'Show only ' + NAMES[c]}"><span class="dot ${CC[c]}"></span> ${innerWidth < 640 ? SHORT[c] : NAMES[c]}${CHEV}</a></td>${pcols.map((pl) => {
      if (!plOf(c).includes(pl)) return '<td>–</td>';
      const g = moneyProg(c, pl, MONEY[pl].find((x) => x.main)); cells.push({ c, pl, g });
      return `<td data-s="${g.done ?? ''}"><span class="mcell"><b>${g.met ? TICK + 'Ready' : pct(g.done)}</b>${meter(PC[pl], g.done)}<small>${g.limit ? `${fmt(g.limit.val)} of ${big(g.limit.need)} ${esc(g.limit.sl)}` : ''}</small></span></td>`;
    }).join('')}</tr>`).join('')}</tbody></table>${pcols.map((pl) => info('t|' + pl, pl, true)).join('')}<p class="malso">Rules read ${esc(tfmt(MONEY_READ + 'T12:00', { month: 'short', day: 'numeric', year: 'numeric' }))}. Platforms count only qualified views, so a views bar is an upper bound.</p>`;
    const best = cells.filter((x) => x.g.done != null).sort((a, b) => b.g.done - a.g.done)[0];
    $('#mn-head').innerHTML = best ? `<b>${pct(best.g.done)}</b>closest: ${NAMES[best.c]} on ${best.pl}` : '';
    // a program: what it pays, what has to be true (each line ticked when it is), and what to do once it all is
    const progs = (c, pl) => MONEY[pl].map((g0) => { const g = moneyProg(c, pl, g0), n = g.reqs.filter((q) => !q.or).length;
      return `<div class="mprog${g.met ? ' met' : ''}"><div class="mprog-head"><a href="${esc(g.src)}" target="_blank" rel="noopener" title="Open the platform's page">${esc(g.name)}${g.invite ? '<span class="tag">Invite only</span>' : ''}${g.official === false ? '<span class="tag" title="The platform&#39;s own page did not load; this figure is from third-party pages">Unofficial figure</span>' : ''}</a><b>${g.invite ? '' : g.met ? TICK + 'Ready to apply' : pct(g.done)}</b></div><p class="mpays">${esc(g.pays)}</p>
        ${g.reqs.length ? `<p class="mrule"><b>Needs</b> ${esc(g.rule || (n > 1 ? `all ${n} of these` : 'this one number'))}</p>` : ''}
        ${g.reqs.map((q) => q.k === 'x' ? `<div class="mreq alt"><div class="row"><span><i class="mor">or</i>${esc(q.label)}</span><span>– / ${big(q.need)}</span></div><div class="mpace">${esc(q.pace)}</div></div>`
          : `<div class="mreq"><div class="row"><span>${q.done >= 1 ? TICK : TODO}${esc(q.label)}</span><span>${fmt(q.val)} / ${big(q.need)}</span></div>${meter(PC[pl], q.done)}${q.pace ? `<div class="mpace">${esc(q.pace)}</div>` : ''}</div>`).join('')}
        ${g.then ? `<p class="mrule"><b>Then</b> ${esc(g.then)}</p>` : ''}${g.also ? `<p class="malso">${esc(g.also)}</p>` : ''}</div>`; }).join('');
    const kidsNote = (c, pl) => '';
    const box = $('#mn-cards'); box.classList.toggle('one', group === 'ch' ? cs.length === 1 : pcols.length === 1); box.classList.toggle('pl', group === 'pl');
    box.innerHTML = group === 'ch'
      ? cs.map((c) => `<section class="card chcard ${CC[c]}"><div class="chtop"><h2 class="chname"><span class="dot ${CC[c]}"></span>${NAMES[c]}</h2></div>
        <div class="mplats">${pcols.filter((pl) => plOf(c).includes(pl)).map((pl) => { const key = c + '|' + pl; return `<div class="mplat"><div class="mplat-head"><span class="ico ${PC[pl]}">${ICON[pl]}</span>${pl}<span class="angle">${esc(HANDLE[c][pl])}</span>${ibtn(key, pl)}</div>${info(key, pl)}${kidsNote(c, pl)}${progs(c, pl)}</div>`; }).join('')}</div></section>`).join('')
      : pcols.map((pl) => { const key = 'p|' + pl; return `<section class="card chcard"><div class="chtop"><h2 class="chname"><span class="mplat-head"><span class="ico ${PC[pl]}">${ICON[pl]}</span></span>${pl}${ibtn(key, pl)}</h2></div>${info(key, pl)}
        <div class="mplats">${cs.filter((c) => plOf(c).includes(pl)).map((c) => `<div class="mplat"><div class="mplat-head"><span class="dot ${CC[c]}"></span>${NAMES[c]}<span class="angle">${esc(HANDLE[c][pl])}</span></div>${kidsNote(c, pl)}${progs(c, pl)}</div>`).join('')}</div></section>`; }).join('');
  }
  $('#tab-money').addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-info]'); if (!b) return; const k = b.dataset.info; if (openInfo.has(k)) openInfo.delete(k); else openInfo.add(k); renderMoney(); sortTables(); const again = $(`#tab-money button[data-info="${k}"]`); if (again) again.focus(); });

  // ---------- the Account / Platform switch in the filter bar ----------
  // one switch for every card and chart (Kyle, 12-29). A chart that would draw a single series falls to the other split: one account is
  // drawn by its platforms, one platform by the accounts.
  const SPLITS = { ch: 'Account', pl: 'Platform' };
  const eff = (cs = scopeChs(), pls = selPls()) => { const s = state.an.by; return s === 'ch' && cs.length < 2 && pls.length > 1 ? 'pl' : s === 'pl' && pls.length < 2 && cs.length > 1 ? 'ch' : s; };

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
      const day = (k) => { const x = sl.filter((s) => s.day === k); return `<div class="daycol"><h3>${dayName(k)}<small>${esc(tfmt(k + 'T12:00', { weekday: 'short', month: 'short', day: 'numeric' }))} · ${(() => { const live = x.filter((s) => !heldSlot(s)), n = live.filter((s) => !s.rows.every((r) => r.status === 'To be made')).length, of = Math.max(target(c, k), live.length); return `${n} of ${of} slot${of === 1 ? '' : 's'} filled`; })()}</small></h3>${x.length ? `<ol class="slots">${x.map(slotHtml).join('')}</ol>` : '<p class="empty">Nothing scheduled.</p>'}</div>`; };
      const ld = [...new Set(later.map((s) => s.day))];
      return `<section class="card chcard ${CC[c]}"><div class="chtop"><h2 class="chname"><span class="dot ${CC[c]}"></span>${NAMES[c]}</h2></div><div class="days">${day(t)}${day(tm)}
        ${ld.length ? `<details class="tv"><summary>Later: ${later.filter((s) => !s.rows.every((r) => r.status === 'To be made')).length} videos planned, ${later.filter((s) => s.rows.every((r) => r.status === 'To be made')).length} open slots</summary><div class="days" style="margin-top:12px">${ld.map((k) => `<div class="daycol"><h3>${esc(tfmt(k + 'T12:00', { weekday: 'long', month: 'short', day: 'numeric' }))}</h3><ol class="slots">${later.filter((s) => s.day === k).map(slotHtml).join('')}</ol></div>`).join('')}</div></details>` : ''}</div></section>`;
    }).join('');
    const open = cs.flatMap((c) => slotsOf(sched(c)).filter((s) => s.rows.every((r) => r.status === 'To be made') && new Date(s.when) > Date.now()).map((s) => ({ ...s, c })));
    const odays = [...new Set(open.map((s) => s.day))];
    $('#soon-prod').innerHTML = `<div><h3 style="font:600 17px var(--display);margin-bottom:8px">Open slots to fill (${open.length})</h3>${open.length ? `<ul class="openlist">${odays.map((k) => `<li><b>${esc(tfmt(k + 'T12:00', { weekday: 'short', month: 'short', day: 'numeric' }))}</b><span>${open.filter((s) => s.day === k).map((s) => `<span class="chip">${sChip('To be made')}<span class="dot ${CC[s.c]}"></span>${esc(hm(s.when))}${state.ch === 'all' ? ' ' + NAMES[s.c] : ''}</span>`).join('')}</span></li>`).join('')}</ul>` : '<p class="empty">No slot is marked open.</p>'}</div>`;
  }

  // ---------- Links ----------
  // every channel's public profile, and under it the creator-side page (which needs that channel's login); nothing private
  const STUDIO = { YouTube: (c) => `https://studio.youtube.com/channel/${YTID[c]}`, TikTok: () => 'https://www.tiktok.com/tiktokstudio' };
  function renderLinks() {
    const btn = (cls, ico, title, sub, url) => `<a class="lbtn ${cls}" href="${esc(url)}" target="_blank" rel="noopener"><span class="ico">${ico}</span><span class="pl"><b>${esc(title)}</b><small>${esc(sub)}</small></span><span class="arrow" aria-hidden="true">↗</span></a>`;
    const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    const groups = CHS.map((c) => `<section class="card chcard ${CC[c]} lgroup"><div class="chtop"><h2 class="chname"><span class="dot ${CC[c]}"></span>${NAMES[c]}</h2></div>
      <div class="lgrid">${plOf(c).map((pl) => `<div class="lcol">${btn(PC[pl], ICON[pl], pl, HANDLE[c][pl], LINKS[c][pl])}${STUDIO[pl] ? btn('studio', LOCK, pl === 'YouTube' ? 'YouTube Studio' : 'TikTok Studio', "Needs that channel's login", STUDIO[pl](c)) : pl === 'Facebook' ? `<p class="lnote">Managed by switching into the Page on Facebook; every Instagram reel is posted here too.</p>` : `<p class="lnote">Instagram has no separate studio page: the profile above is the place, signed in as the channel.</p>`}</div>`).join('')}</div></section>`);
    const other = `<section class="card lgroup"><div class="chtop"><h2 class="chname">Other</h2></div><div class="lgrid">
      <div class="lcol">${btn('other', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9l-4 3 4 3M16 9l4 3-4 3M14 5l-4 14"/></svg>', "This tracker's code", 'github.com/kaustin923/turns-out-dashboard', 'https://github.com/kaustin923/turns-out-dashboard')}</div>
      <div class="lcol">${btn('other', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/></svg>', "The Sports Board's older film page", 'kaustin923.github.io/okay-but-how-dashboard', 'https://kaustin923.github.io/okay-but-how-dashboard/')}</div></div></section>`;
    $('#links-list').innerHTML = groups.join('') + other;
  }

  // ---------- routing ----------
  // addresses: #tab[/channel][?options]. #analytics/obh?r=7d&g=day&p=YouTube&o=videos,watch&f=views, #videos/all?sort=likes&p=TikTok,
  // #video/<channel>/<key> for one video. Drill-down links push a new address, so the back button returns; changing a filter
  // replaces it. The analytics and video-list options are also remembered in this browser.
  const RENDER = { overview: renderOverview, videos: renderVideos, analytics: renderAnalytics, money: renderMoney, soon: renderSoon, links: renderLinks, video: renderVideo };
  const AN0 = { r: 'all', g: 'day', p: 'all', by: 'ch', o: [] }, VQ0 = { sort: 'new', lay: 'grid' }, FILTERED = { overview: 1, videos: 1, analytics: 1 }, PLAT = { ...FILTERED, money: 1 }, SPLIT = { overview: 1, analytics: 1, money: 1 };   // the tabs the range, the platform and the Account / Platform switch apply to
  const load = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch (e) { return { ...d }; } };
  const saveAn = () => { try { localStorage.setItem('deskAn', JSON.stringify(state.an)); localStorage.setItem('deskVq', JSON.stringify(state.vq)); } catch (e) { /* no storage */ } };
  state.an = load('deskAn', AN0); state.vq = load('deskVq', VQ0); delete state.vq.view;
  if (!RANGES[state.an.r]) state.an.r = 'all'; if (!GROUPS[state.an.g]) state.an.g = 'day'; if (state.an.p !== 'all' && !PL.includes(state.an.p)) state.an.p = 'all'; if (!SPLITS[state.an.by]) state.an.by = 'ch';
  state.an.o = (Array.isArray(state.an.o) ? state.an.o : []).filter((x) => SECTIONS.includes(x));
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
  function take(p) {   // put a parsed address into the state; a filter the address does not name stays as it is
    state.tab = p.tab; if (p.ch === 'all' || CHS.includes(p.ch)) state.ch = p.ch;
    if (p.tab === 'video') state.vid = p.vid;
    const q = p.q;
    if (q) { if (RANGES[q.r]) state.an.r = q.r; if (q.p === 'all' || PL.includes(q.p)) state.an.p = q.p; if (SPLITS[q.by]) state.an.by = q.by; }
    if (p.tab === 'analytics' && q) { if (GROUPS[q.g]) state.an.g = q.g; if (q.o != null) state.an.o = q.o.split(',').filter((x) => SECTIONS.includes(x)); state.focus = q.f || null; if (state.focus && SECTIONS.includes(state.focus) && !state.an.o.includes(state.focus)) state.an.o.push(state.focus); }
    if (p.tab === 'videos' && q && VSORT[q.sort]) state.vq.sort = q.sort;
    saveAn();
  }
  function canonical() {
    if (state.tab === 'video') return '#video/' + state.vid.split('/').map(encodeURIComponent).join('/');
    const base = '#' + state.tab + (state.ch === 'all' ? '' : '/' + state.ch), x = {};
    if (FILTERED[state.tab] && state.an.r !== 'all') x.r = state.an.r; if (PLAT[state.tab] && state.an.p !== 'all') x.p = state.an.p; if (SPLIT[state.tab] && state.an.by === 'pl') x.by = 'pl';
    if (state.tab === 'analytics') { if (state.an.g !== 'day') x.g = state.an.g; if (state.an.o.length) x.o = state.an.o.join(','); }
    if (state.tab === 'videos' && state.vq.sort !== 'new') x.sort = state.vq.sort;
    return base + (Object.keys(x).length ? '?' + qstr(x) : '');
  }
  // the filter bar under the tabs: channel, range, platform and (on Analytics) grouping, always in one place; it folds to one line
  let fopen = innerWidth >= 760; try { const f = localStorage.getItem('deskF'); if (f != null) fopen = f === '1'; } catch (e) { /* no storage */ }
  function filters() {
    const seg = (name, opts, cur, aria) => `<div class="seg" role="group" aria-label="${aria}">${opts.map(([k, l, dot]) => `<button type="button" data-f="${name}" data-v="${k}" aria-pressed="${k === cur}">${dot ? `<span class="dot ${dot}"></span>` : ''}${l}</button>`).join('')}</div>`;
    const f = FILTERED[state.tab], an = state.tab === 'analytics', sw = SPLIT[state.tab], wide = innerWidth >= 1280 && !sw, phone = innerWidth < 640;   // platform names in full only where the whole bar still fits on one line
    const RS = { today: 'Today', '7d': '7d', '30d': '30d', all: 'All time' }, GS = { day: 'Day', week: 'Week', video: 'Video' }, CS = innerWidth < 1100 || state.tab === 'analytics' ? { ...SHORT, obh: 'Sports', hitl: 'Loop' } : SHORT;
    $('#fbody').innerHTML = (sw ? seg('by', Object.entries(SPLITS), state.an.by, 'Cards and charts by') : '') + (state.tab === 'video' ? '' : seg('ch', [['all', 'All'], ...CHS.map((c) => [c, CS[c], CC[c]])], state.ch, 'Channel'))
      + (f ? seg('r', Object.entries(RS), state.an.r, 'Time range') : '') + (PLAT[state.tab] ? seg('p', [['all', 'All'], ...PL.map((p) => [p, wide ? p : ABBR[p], PC[p]])], state.an.p, 'Platform') : '')
      + (an ? seg('g', Object.entries(GS).filter(([k]) => k !== 'week' || (state.an.r !== '7d' && state.an.r !== 'today')), state.an.g, 'Group by') : '');
    $('#fsum').textContent = [...(sw ? ['By ' + SPLITS[state.an.by].toLowerCase()] : []), state.ch === 'all' ? 'All channels' : (innerWidth < 560 ? SHORT : NAMES)[state.ch], ...(f ? [RANGES[state.an.r]] : []), ...(PLAT[state.tab] ? [state.an.p === 'all' ? 'All platforms' : state.an.p] : []), ...(an ? [GROUPS[state.an.g]] : [])].join(' · ');
    $('#fsum').hidden = fopen; $('#top').classList.toggle('collapsed', !fopen); $('#ftog').setAttribute('aria-expanded', String(fopen)); $('#ftog').hidden = state.tab === 'video';
    // one line at every width from a half-screen window up: tighter buttons first, then no colour dots, then smaller type
    const bar = $('.fbar'), fb = $('#fbody'); bar.classList.remove('t1', 't2', 't3');
    if (!phone && fopen && fb.firstElementChild) for (const t of ['t1', 't2', 't3']) { if (fb.offsetHeight <= fb.firstElementChild.offsetHeight + 4) break; bar.classList.add(t); }
    document.documentElement.style.setProperty('--top-h', $('#top').offsetHeight + 'px');
  }
  $('#fbody').addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-f]'); if (!b) return; if (b.dataset.f === 'ch') state.ch = b.dataset.v; else state.an[b.dataset.f] = b.dataset.v; saveAn(); apply(); });
  const foldFilters = () => { fopen = !fopen; try { localStorage.setItem('deskF', fopen ? '1' : '0'); } catch (e) { /* no storage */ } filters(); };
  $('#ftog').addEventListener('click', foldFilters); $('#fsum').addEventListener('click', foldFilters);
  function apply() {
    if ((state.an.r === '7d' || state.an.r === 'today') && state.an.g === 'week') state.an.g = 'day';
    const navTab = state.tab === 'video' ? 'videos' : state.tab;
    $$('.tabs a').forEach((a) => { if (a.dataset.tab === navTab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== state.tab; });
    // on a phone the tab strip scrolls sideways: keep the current tab in view (Links is the sixth)
    const cur = $('.tabs a[aria-current]'); if (cur && cur.parentElement.scrollWidth > cur.parentElement.clientWidth) cur.parentElement.scrollLeft = cur.offsetLeft - (cur.parentElement.clientWidth - cur.offsetWidth) / 2;
    filters();
    if (state.tab !== 'video') { $('#page-title').textContent = TABS[state.tab] + (state.ch === 'all' ? '' : ` · ${NAMES[state.ch]}`); document.title = `${TABS[state.tab]} · Channel Desk`; }
    const want = canonical();
    if (location.hash !== want) history.replaceState(null, '', want);
    try { localStorage.setItem('desk', JSON.stringify({ tab: state.tab === 'video' ? 'videos' : state.tab, ch: state.ch })); } catch (e) { /* no storage */ }
    draw();
  }
  function draw() { if (!state.a) return; tips = []; hideTip(); try { RENDER[state.tab](); sortTables(); } catch (e) { console.error(e); $('#feedback').hidden = false; $('#feedback').textContent = 'Part of this tab could not be drawn: ' + e.message; } }
  let depth = 0;   // in-page steps taken, so Back can use the browser's history
  addEventListener('hashchange', () => { const p = parseHash(); if (!p) return; depth++; const moved = p.tab !== state.tab || p.tab === 'video' || (p.q && p.q.f); take(p); apply(); if (moved && !state.focus) scrollTo(0, 0); });
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-back]'); if (b && depth > 0) { e.preventDefault(); history.back(); } });
  $('#vview').addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (!b) return; state.vq.lay = b.dataset.v; saveAn(); apply(); });
  $('#vsort').addEventListener('change', (e) => { if (!VSORT[e.target.value]) return; state.vq.sort = e.target.value; delete tsort.vtab; saveAn(); apply(); });
  let rz, lastW = innerWidth; addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rz); rz = setTimeout(() => { filters(); draw(); }, 150); });

  // an open tab or an installed copy of the page keeps running the code it loaded: on 12-16 Kyle's showed a two-day-old layout with fresh numbers.
  // Every refresh now asks the server which app.js the page should be running and reloads once if it is not this one.
  const BUILD = 40;
  async function newerBuild() {
    try { const r = await fetch('index.html?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return false; const m = /app\.js\?v=(\d+)/.exec(await r.text()); return !!m && +m[1] !== BUILD; } catch { return false; }
  }
  let busy = false, lastTry = 0;
  async function refresh(manual) {
    if (busy) return; busy = true; lastTry = Date.now();
    try { await readAll(manual); } catch (e) { console.error(e); } finally { busy = false; const b = $('#refresh'); b.disabled = false; const l = b.querySelector('.label'); if (l.textContent === '…') l.textContent = state.a ? ago(state.a.generatedAt) : 'Refresh'; }
  }
  async function readAll(manual) {
    if (await newerBuild()) { try { if (sessionStorage.getItem('reloadedFor') !== 'pending') { sessionStorage.setItem('reloadedFor', 'pending'); location.reload(); return; } } catch { location.reload(); return; } } else { try { sessionStorage.removeItem('reloadedFor'); } catch {} }
    const btn = $('#refresh'), lab = btn.querySelector('.label'), fb = $('#feedback'); btn.disabled = true; lab.textContent = '…';
    const [a, ...feeds] = await Promise.all([file('main', 'analytics.json'), file('live-data', 'youtube.json'), file('live-data', 'youtube-obh.json'), file('live-data', 'youtube-kids.json'), file('live-data', 'youtube-hitl.json')]);
    if (a) {
      const was = state.a && state.a.generatedAt;
      if (!was || a.generatedAt >= was) state.a = prepare(a, feeds);   // never step back to an older copy
      // the Mac reads the YouTube feeds itself on every run; GitHub's own feed read is mentioned only when it is newer (GitHub runs its timer only a few times a day)
      const feedNewer = state.a.feedCheckedAt && new Date(state.a.feedCheckedAt) > new Date(state.a.generatedAt);
      btn.title = `Numbers read ${ago(state.a.generatedAt)}. Press to read them again; the page also does every 5 minutes.`;
      const same = manual && was && was === state.a.generatedAt;   // a press that finds nothing newer says so (Kyle, 12-23: "why is the refresh button not working?")
      fb.hidden = !same; fb.textContent = same ? `Checked just now: nothing newer yet. The latest numbers were read at ${new Date(state.a.generatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}; the Mac sends new ones about every 15 minutes (the run on the hour takes about 20).` : '';
      draw();
    } else { fb.hidden = false; fb.textContent = 'Could not reach GitHub. Check the connection and press Refresh again.'; if (!state.a) $$('[data-panel]:not([hidden]) .chart, #ov-tiles').forEach((e) => { e.innerHTML = '<p class="empty">No data yet.</p>'; }); }
    btn.disabled = false; lab.textContent = state.a ? ago(state.a.feedCheckedAt && new Date(state.a.feedCheckedAt) > new Date(state.a.generatedAt) ? state.a.feedCheckedAt : state.a.generatedAt) : 'Refresh';   // the button says how old the numbers are
  }
  $('#ov-channels').addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button.kpi'); if (!b) return; const c = b.dataset.ch, k = b.dataset.k; openKpi = k;   /* one pick switches every card (Kyle, 12-16) */ renderOverview(); sortTables(); const again = $(`#ov-channels button.kpi[data-ch="${c}"][data-k="${k}"]`); if (again) again.focus({ preventScroll: true }); });
  $('#refresh').addEventListener('click', () => refresh(true));
  const p0 = parseHash(); if (p0) take(p0);
  apply(); refresh(false);
  setInterval(() => { if (document.visibilityState === 'visible') refresh(false); }, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - lastTry > 2 * 60000) refresh(false); });   // a phone stops the timer while the page is away
})();
