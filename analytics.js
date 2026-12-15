// analytics.js: both channels on one page (index.html), from analytics.json (main, written by the Mac every 15 minutes) and
// the two public YouTube feeds (youtube.json and youtube-obh.json on live-data, written by GitHub every 15 minutes).
// index.html#obh shows Okay But How's videos only. No AI anywhere.
(() => {
  const REPO = 'kaustin923/turns-out-dashboard', GOOD_STAYED = 60, CHS = { turnsout: 'to', obh: 'obh' }, NAMES = { turnsout: 'Turns Out', obh: 'Okay But How' };
  const PL = ['YouTube', 'TikTok', 'Instagram'], CLS = { YouTube: 'yt', TikTok: 'tt', Instagram: 'ig' };
  const $ = (s) => document.querySelector(s);
  const fmt = (n) => n == null ? '–' : n.toLocaleString('en-US');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ago = (iso) => { if (!iso) return 'never'; const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
  const when = (iso) => new Date(iso).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const day = (iso) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const secs = (s) => { if (!s) return null; const [m, x] = String(s).split(':').map(Number); return m * 60 + x; };
  const mmss = (s) => s == null ? '–' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  const median = (a) => { const b = a.filter((x) => x != null).sort((x, y) => x - y); if (!b.length) return null; const m = b.length >> 1; return b.length % 2 ? b[m] : Math.round((b[m - 1] + b[m]) / 2); };
  // only https links go into an href (security review, 12-14): anything else becomes a link to the video list
  const safe = (u) => (/^https:\/\//.test(u || '') ? u : '#videos');
  const ytId = (v) => v.YouTube && v.YouTube.url ? (v.YouTube.url.split('shorts/')[1] || '').slice(0, 11) : null;
  // Shorts thumbnails: hq720 is the frame with blurred sides, so a centre crop shows the picture; older uploads only have hqdefault
  const thumb = (id, alt = '') => id ? `<img src="https://i.ytimg.com/vi/${id}/hq720.jpg" alt="${esc(alt)}" loading="lazy" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='https://i.ytimg.com/vi/${id}/hqdefault.jpg'}">` : '';
  let state = { data: null, ch: 'all', sort: 'published', asc: false, cardSort: 'published' };

  async function file(ref, name) {
    const tries = [
      () => fetch(`https://api.github.com/repos/${REPO}/contents/${name}?ref=${ref}`, { headers: { Accept: 'application/vnd.github.raw+json' }, cache: 'no-store' }),
      () => fetch(`https://raw.githubusercontent.com/${REPO}/${ref}/${name}?t=${Date.now()}`, { cache: 'no-store' }),
      () => fetch(`${name}?t=${Date.now()}`, { cache: 'no-store' }),
    ];
    for (const t of tries) { try { const r = await t(); if (r.ok) return await r.json(); } catch (e) { /* next */ } }
    return null;
  }

  function merge(data, feeds) {
    const byId = {}; for (const f of feeds) for (const v of (f && f.videos) || []) byId[v.id] = v;
    for (const v of data.videos) {
      const y = v.YouTube; if (!y || !y.url) continue;
      const f = byId[ytId(v)];
      if (f && f.views != null) { y.views = Math.max(y.views || 0, f.views); if (f.likes != null) y.likes = f.likes; }
      v.total = PL.reduce((s, p) => s + ((v[p] && v[p].views) || 0), 0);
    }
    data.feedCheckedAt = feeds.map((f) => f && f.checkedAt).filter(Boolean).sort().pop();
    for (const v of data.videos) {
      // watch-through from a handful of views says nothing (one view read as 100% on 12-14): show it from 20 views up
      const yv = v.YouTube && v.YouTube.views >= 20; v.stayed = yv ? v.YouTube.stayed : null; v.watched = yv ? v.YouTube.avgView : null; v.lengthS = secs(v.length);
      v.hours = Math.max(0.25, (Date.now() - new Date(v.published)) / 3.6e6);
    }
    return data;
  }

  function summary(d, ch) {
    const vs = d.videos.filter((v) => v.channel === ch), c = d.channels.find((x) => x.id === ch);
    const by = Object.fromEntries(PL.map((p) => [p, vs.reduce((s, v) => s + ((v[p] && v[p].views) || 0), 0)]));
    const total = PL.reduce((s, p) => s + by[p], 0);
    const organic = vs.filter((v) => !v.note);
    const stayed = vs.map((v) => v.stayed).filter((x) => x != null && x > 0);
    return { c, vs, by, total, count: vs.length, med: median(organic.map((v) => v.total)), best: [...organic].sort((a, b) => b.total - a.total)[0],
      stayedAvg: stayed.length ? stayed.reduce((a, b) => a + b, 0) / stayed.length : null, followers: PL.reduce((s, p) => s + ((c.followers || {})[p] || 0), 0) };
  }

  function tiles(d) {
    const a = summary(d, 'turnsout'), b = summary(d, 'obh');
    const avg = [a.stayedAvg, b.stayedAvg].filter((x) => x != null);
    const t = (label, num, small, cls = '') => `<div class="tile"><div class="label">${label}</div><div class="num ${cls}">${num}</div><div class="small">${small}</div></div>`;
    $('#tiles').innerHTML = [
      t('Views, both channels', fmt(a.total + b.total), `${a.count + b.count} videos on 3 platforms`),
      t('Turns Out', fmt(a.total), `${a.count} videos · median ${fmt(a.med)} a video`, 'to'),
      t('Okay But How', fmt(b.total), `${b.count} videos · median ${fmt(b.med)} a video`, 'obh'),
      t('Followers', fmt(a.followers + b.followers), `Turns Out ${fmt(a.followers)} · Okay But How ${fmt(b.followers)}`),
      t('Stayed to watch', avg.length ? `${Math.round(avg.reduce((x, y) => x + y, 0) / avg.length)}%` : '–', `YouTube average · good is ${GOOD_STAYED}%+`),
    ].join('');
  }

  function hero(d) {
    const pool = d.videos.filter((v) => !v.note && (state.ch === 'all' || v.channel === state.ch));
    const v = [...pool].sort((a, b) => b.total - a.total)[0], h = $('#hero');
    if (!v) { h.querySelector('h3').textContent = 'No videos yet'; return; }
    const id = ytId(v), link = safe((v.YouTube && v.YouTube.url) || (v.Instagram && v.Instagram.url) || (v.TikTok && v.TikTok.url));
    h.href = link; h.target = link.startsWith('http') ? '_blank' : ''; h.rel = 'noopener';
    h.innerHTML = `${thumb(id, '')}<span class="badge">Most watched${state.ch === 'all' ? '' : ' on ' + NAMES[state.ch]}, unpaid</span><h3>${esc(v.title)}</h3>
      <p>${fmt(v.total)} views · ${PL.filter((p) => v[p]).map((p) => `${p} ${fmt(v[p].views)}`).join(' · ')} · ${NAMES[v.channel]}</p>`;
  }

  function platformBars(d) {
    $('#platform-bars').innerHTML = ['turnsout', 'obh'].map((ch) => {
      const s = summary(d, ch), tot = s.total || 1;
      return `<div><div class="pbar-head"><span><span class="dot ${CHS[ch]}" style="margin-left:0"></span>${esc(s.c.name)}</span><span>${fmt(s.total)}</span></div>
        <div class="split">${PL.map((p) => `<span class="${CLS[p]}" style="width:${100 * s.by[p] / tot}%" title="${p} ${fmt(s.by[p])}"></span>`).join('')}</div>
        <div class="splitlab">${PL.map((p) => `<span>${p} ${fmt(s.by[p])} (${Math.round(100 * s.by[p] / tot)}%)</span>`).join('')}</div></div>`;
    }).join('');
  }

  function findings(d) {
    const out = [], add = (cls, html) => out.push(`<li class="${cls}">${html}</li>`);
    const all = d.videos.filter((v) => !v.note), name = (v) => `<b>${esc(v.title)}</b><span class="dot ${CHS[v.channel]}" title="${NAMES[v.channel]}"></span>`;
    const top = [...all].sort((a, b) => b.total - a.total).slice(0, 3);
    if (top.length) add('good', `Most watched without paid help: ${top.map((v) => `${name(v)} ${fmt(v.total)}`).join(', ')}.`);
    for (const ch of ['turnsout', 'obh']) {
      const s = summary(d, ch); if (!s.total) continue;
      const order = PL.filter((p) => s.by[p]).sort((x, y) => s.by[y] - s.by[x]);
      add('', `${esc(s.c.name)}: ${order.map((p) => `${p} ${Math.round(100 * s.by[p] / s.total)}%`).join(', ')} of views.` + (order[0] === 'Instagram' ? ' Instagram is carrying it; post there first and on time.' : ''));
    }
    const stalled = d.videos.filter((v) => v.YouTube && v.hours > 2 && (v.YouTube.views || 0) <= 2);
    if (stalled.length) add('bad', `YouTube has shown ${stalled.length} recent Short${stalled.length > 1 ? 's' : ''} to almost nobody after 2+ hours: ${stalled.slice(0, 5).map(name).join(', ')}. YouTube is holding back new uploads; space posts further apart.`);
    for (const p of ['TikTok', 'Instagram']) {
      const zero = d.videos.filter((v) => v[p] && v.hours > 3 && !(v[p].views > 0));
      if (zero.length) add('bad', `${p} has shown ${zero.length > 1 ? 'these' : 'this'} to nobody after 3+ hours: ${zero.slice(0, 5).map(name).join(', ')}. No warning on the post; check it in ${p}'s app and repost if it stays at zero.`);
    }
    const rated = all.filter((v) => v.stayed != null && v.stayed > 0 && (v.YouTube.views || 0) >= 100);
    const good = rated.filter((v) => v.stayed >= GOOD_STAYED), weak = rated.filter((v) => v.stayed < 50);
    if (good.length) add('good', `Held people on YouTube (${GOOD_STAYED}%+ stayed): ${good.map((v) => `${name(v)} ${v.stayed}%`).join(', ')}.`);
    if (weak.length) add('warn', `Lost people in the first second (under 50% stayed): ${weak.map((v) => `${name(v)} ${v.stayed}%`).join(', ')}. The opening picture is the fix.`);
    const lenKnown = all.filter((v) => v.lengthS && v.hours > 6);
    const short = lenKnown.filter((v) => v.lengthS <= 50), long = lenKnown.filter((v) => v.lengthS > 60);
    if (short.length >= 2 && long.length >= 2) add('', `Length: under 50 seconds, median ${fmt(median(short.map((v) => v.total)))} views a video (${short.length}); over a minute, median ${fmt(median(long.map((v) => v.total)))} (${long.length}). Over a minute is what TikTok pays for.`);
    const fresh = all.filter((v) => v.hours <= 24 && v.hours >= 1).sort((a, b) => b.total / b.hours - a.total / a.hours)[0];
    if (fresh) add('good', `Fastest in the last day: ${name(fresh)}, ${fmt(Math.round(fresh.total / fresh.hours))} views an hour.`);
    const paid = d.videos.filter((v) => v.note); for (const v of paid) add('warn', `${name(v)}: ${esc(v.note)}. Left out of the medians and top lists.`);
    const a = summary(d, 'turnsout'), b = summary(d, 'obh');
    if (a.med != null && b.med != null) add('', `Typical video: Turns Out ${fmt(a.med)} views, Okay But How ${fmt(b.med)}. Okay But How has more history; compare again after a week of both.`);
    $('#findings').innerHTML = out.join('') || '<li class="empty">Not enough numbers yet.</li>';
  }

  function compare(d) {
    $('#compare-grid').innerHTML = ['turnsout', 'obh'].map((ch) => {
      const s = summary(d, ch), cls = CHS[ch], tot = s.total || 1;
      return `<div class="chcol ${cls}"><p class="chname ${cls}">${esc(s.c.name)}</p><p class="angle">${esc(s.c.angle)}</p>
        <div class="split">${PL.map((p) => `<span class="${CLS[p]}" style="width:${100 * s.by[p] / tot}%"></span>`).join('')}</div>
        <div class="splitlab">${PL.map((p) => `<span>${p} ${fmt(s.by[p])}</span>`).join('')}</div>
        <dl class="kv"><dt>Total views</dt><dd>${fmt(s.total)}</dd><dt>Videos</dt><dd>${s.count}</dd><dt>Median views a video</dt><dd>${fmt(s.med)}</dd>
        <dt>Best video</dt><dd>${s.best ? esc(s.best.title) + ' · ' + fmt(s.best.total) : '–'}</dd><dt>Stayed to watch (YouTube avg)</dt><dd>${s.stayedAvg == null ? '–' : Math.round(s.stayedAvg) + '%'}</dd>
        ${PL.map((p) => `<dt>${p} followers</dt><dd>${fmt((s.c.followers || {})[p])}</dd>`).join('')}</dl></div>`;
    }).join('');
  }

  function growth(d) {
    const h = (d.history || []).filter((x) => x.turnsout && x.obh);
    const el = $('#growth-chart');
    if (h.length < 2) { el.innerHTML = '<p class="empty">The Mac started keeping count on Dec 14. The lines appear after the next update or two.</p>'; return; }
    const W = 900, H = 230, L = 58, R = 16, T = 14, B = 28;
    const tot = (x) => PL.reduce((s, p) => s + (x.views[p] || 0), 0);
    const pts = h.map((x) => ({ t: +new Date(x.t), a: tot(x.turnsout), b: tot(x.obh) }));
    const t0 = pts[0].t, t1 = pts[pts.length - 1].t || t0 + 1, max = Math.max(...pts.map((p) => Math.max(p.a, p.b))) * 1.08 || 1;
    const X = (t) => L + (W - L - R) * (t - t0) / Math.max(1, t1 - t0), Y = (v) => T + (H - T - B) * (1 - v / max);
    const line = (k) => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)},${Y(p[k]).toFixed(1)}`).join('');
    const area = (k) => `${line(k)}L${X(t1).toFixed(1)},${Y(0)}L${X(t0).toFixed(1)},${Y(0)}Z`;
    const ticks = [0, 0.5, 1].map((f) => Math.round(max * f / 1.08));
    const last = pts[pts.length - 1];
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${ticks.map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join('')}
      <path d="${area('b')}" fill="var(--obh)" fill-opacity=".10"/><path d="${area('a')}" fill="var(--to)" fill-opacity=".12"/>
      <path d="${line('a')}" fill="none" stroke="var(--to)" stroke-width="2.5"/><path d="${line('b')}" fill="none" stroke="var(--obh)" stroke-width="2.5"/>
      <circle cx="${X(t1)}" cy="${Y(last.a)}" r="4.5" fill="var(--to)"/><circle cx="${X(t1)}" cy="${Y(last.b)}" r="4.5" fill="var(--obh)"/>
      <text x="${L}" y="${H - 8}">${when(new Date(t0).toISOString())}</text><text x="${W - R}" y="${H - 8}" text-anchor="end">${when(new Date(t1).toISOString())}</text></svg>
      <div class="legend"><span><i style="background:var(--to)"></i>Turns Out ${fmt(last.a)}</span><span><i style="background:var(--obh)"></i>Okay But How ${fmt(last.b)}</span></div>`;
  }

  function rows(d) { return d.videos.filter((v) => state.ch === 'all' || v.channel === state.ch); }
  function sortKey(v, k) { return k === 'title' ? v.title.toLowerCase() : k === 'published' ? v.published : PL.includes(k) ? ((v[k] && v[k].views) ?? -1) : k === 'length' ? (v.lengthS ?? -1) : (v[k] ?? -1); }

  function cards(d) {
    const k = state.cardSort, vs = [...rows(d)].sort((a, b) => { const x = sortKey(a, k), y = sortKey(b, k); return x < y ? 1 : x > y ? -1 : 0; });
    const organicMax = Math.max(1, ...d.videos.filter((v) => !v.note).map((v) => v.total));
    $('#vgrid').innerHTML = vs.map((v) => {
      const id = ytId(v), tot = v.total || 1;
      const chip = (p) => { const x = v[p]; if (!x) return `<span class="pc none ${CLS[p]}"><span class="pdot"></span>${p} –</span>`;
        return /^https:\/\//.test(x.url || '') ? `<a class="pc ${CLS[p]}" href="${esc(x.url)}" target="_blank" rel="noopener" title="Open on ${p}"><span class="pdot"></span>${p} ${fmt(x.views)} <span class="arrow">↗</span></a>` : `<span class="pc ${CLS[p]}"><span class="pdot"></span>${p} ${fmt(x.views)}</span>`; };
      const st = v.stayed ? `<span>Stayed <b class="${v.stayed >= GOOD_STAYED ? 'good' : v.stayed < 50 ? 'weak' : ''}">${v.stayed}%</b></span>` : '';
      return `<article class="vcard">
        <a class="vthumb" href="${esc(safe((v.YouTube && v.YouTube.url) || (v.Instagram && v.Instagram.url)))}" target="_blank" rel="noopener" aria-label="Watch ${esc(v.title)}">${thumb(id, '')}${id ? '' : `<span class="ph">${esc(v.title)}</span>`}
          <span class="chtag"><span class="dot ${CHS[v.channel]}" style="margin:0"></span>${NAMES[v.channel]}</span>${v.lengthS ? `<span class="len">${mmss(v.lengthS)}</span>` : ''}</a>
        <div class="vbody">
          <h3 class="vtitle">${esc(v.title)}${v.note ? '<span class="tag">paid views</span>' : ''}</h3>
          <div class="vmeta"><span>${day(v.published)}</span></div>
          <div class="vtotal"><strong>${fmt(v.total)}</strong><span>views${v.total > organicMax ? ' (bought)' : ''}</span></div>
          <div class="split" aria-hidden="true">${PL.map((p) => `<span class="${CLS[p]}" style="width:${100 * ((v[p] && v[p].views) || 0) / tot}%"></span>`).join('')}</div>
          <div class="vstats">${st}${v.watched ? `<span>Watched <b>${mmss(v.watched)}</b></span>` : ''}${v.lengthS ? `<span>Length <b>${mmss(v.lengthS)}</b></span>` : ''}</div>
          <div class="pcs">${PL.map(chip).join('')}</div>
        </div></article>`;
    }).join('') || '<p class="empty">No videos yet.</p>';
  }

  function table(d) {
    const k = state.sort, vs = [...rows(d)].sort((a, b) => { const x = sortKey(a, k), y = sortKey(b, k); return (x < y ? -1 : x > y ? 1 : 0) * (state.asc ? 1 : -1); });
    const cell = (v, p) => { const x = v[p]; if (!x) return '<td class="n empty">–</td>'; return `<td class="n">${/^https:\/\//.test(x.url || '') ? `<a class="pc ${CLS[p]}" href="${esc(x.url)}" target="_blank" rel="noopener"><span class="pdot"></span>${fmt(x.views)}</a>` : fmt(x.views)}</td>`; };
    $('#video-table tbody').innerHTML = vs.map((v) => `<tr><td class="title"><span class="dot ${CHS[v.channel]}" style="margin-left:0"></span>${esc(v.title)}${v.note ? '<span class="tag">paid views</span>' : ''}<small>${NAMES[v.channel]}</small></td>
      <td>${when(v.published)}</td>${PL.map((p) => cell(v, p)).join('')}<td class="n"><b>${fmt(v.total)}</b></td>
      <td class="n ${v.stayed == null || !v.stayed ? '' : v.stayed >= GOOD_STAYED ? 'good' : v.stayed < 50 ? 'weak' : ''}">${v.stayed ? v.stayed + '%' : '–'}</td>
      <td class="n">${v.watched ? mmss(v.watched) : '–'}</td><td class="n">${v.lengthS ? mmss(v.lengthS) : '–'}</td></tr>`).join('');
    document.querySelectorAll('th[data-sort]').forEach((th) => { th.classList.toggle('on', th.dataset.sort === k); th.classList.toggle('asc', th.dataset.sort === k && state.asc); });
  }

  function upcoming(d) {
    $('#upcoming').innerHTML = d.channels.map((c) => {
      const seen = new Set(), items = (c.upcoming || []).filter((u) => { const key = u.when + u.title; if (seen.has(key)) return false; seen.add(key); return true; }).slice(0, 8);
      return `<div class="chcol ${CHS[c.id]}"><p class="chname ${CHS[c.id]}">${esc(c.name)}</p><ul class="uplist" style="margin-top:10px">${items.length ? items.map((u) => `<li><time>${when(u.when)}</time>${esc(u.title)} ${u.status === 'To be made' ? '<span class="chip tobemade">to be made</span>' : ''}</li>`).join('') : '<li class="empty">Nothing scheduled yet.</li>'}</ul></div>`;
    }).join('');
  }

  function setChannel(ch) {
    state.ch = ch;
    document.querySelectorAll('.seg button').forEach((x) => x.setAttribute('aria-selected', x.dataset.ch === ch ? 'true' : 'false'));
    $('#page-title').textContent = ch === 'all' ? 'Both channels' : NAMES[ch];
    if (state.data) { hero(state.data); cards(state.data); table(state.data); }
  }

  function render() {
    const d = state.data; if (!d) return;
    tiles(d); hero(d); platformBars(d); findings(d); compare(d); growth(d); cards(d); table(d); upcoming(d);
    $('#freshness').textContent = `Numbers from the Mac ${ago(d.generatedAt)} · YouTube feed ${ago(d.feedCheckedAt)} · refreshes itself every 5 minutes`;
    $('#links').innerHTML = `<a href="turnsout.html">Turns Out's plan, schedule and notes</a> · <a href="https://kaustin923.github.io/okay-but-how-dashboard/" target="_blank" rel="noopener">Okay But How's film page</a>`;
  }

  async function refresh(manual) {
    const btn = $('#refresh'), lab = btn.querySelector('.label'); btn.disabled = true; lab.textContent = 'Refreshing…'; if (manual) $('#feedback').textContent = '';
    const [data, f1, f2] = await Promise.all([file('main', 'analytics.json'), file('live-data', 'youtube.json'), file('live-data', 'youtube-obh.json')]);
    if (data) { state.data = merge(data, [f1, f2]); render(); $('#feedback').textContent = manual ? `Updated ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : ''; }
    else $('#feedback').textContent = 'Could not reach GitHub. Check the connection and press Refresh again.';
    btn.disabled = false; lab.textContent = 'Refresh';
  }

  document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => {
    const ch = b.dataset.ch; history.replaceState(null, '', ch === 'obh' ? '#obh' : ch === 'turnsout' ? '#turnsout' : location.pathname); setChannel(ch); dispatchEvent(new HashChangeEvent('hashchange'));
  }));
  $('#sort').addEventListener('change', (e) => { state.cardSort = e.target.value; cards(state.data); });
  document.querySelectorAll('th[data-sort]').forEach((th) => { th.tabIndex = 0; const go = () => { const k = th.dataset.sort; state.asc = state.sort === k ? !state.asc : k === 'title'; state.sort = k; table(state.data); }; th.addEventListener('click', go); th.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  const fromHash = () => setChannel(location.hash === '#obh' ? 'obh' : location.hash === '#turnsout' ? 'turnsout' : 'all');
  addEventListener('hashchange', () => { const want = location.hash === '#obh' ? 'obh' : location.hash === '#turnsout' ? 'turnsout' : 'all'; if (want !== state.ch) setChannel(want); });
  $('#refresh').addEventListener('click', () => refresh(true));
  fromHash(); refresh(false); setInterval(() => { if (document.visibilityState === 'visible') refresh(false); }, 5 * 60 * 1000);
})();
