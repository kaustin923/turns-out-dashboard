// analytics.js: both channels on one page, from analytics.json (main, written by the Mac every 15 minutes) and the two public
// YouTube feeds (youtube.json and youtube-obh.json on live-data, written by GitHub every 15 minutes). No AI anywhere.
(() => {
  const REPO = 'kaustin923/turns-out-dashboard', GOOD_STAYED = 60, CHS = { turnsout: 'to', obh: 'obh' };
  const PL = ['YouTube', 'TikTok', 'Instagram'], CLS = { YouTube: 'yt', TikTok: 'tt', Instagram: 'ig' };
  const $ = (s) => document.querySelector(s);
  const fmt = (n) => n == null ? '–' : n.toLocaleString('en-US');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ago = (iso) => { if (!iso) return 'never'; const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
  const when = (iso) => new Date(iso).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const secs = (s) => { if (!s) return null; const [m, x] = String(s).split(':').map(Number); return m * 60 + x; };
  const mmss = (s) => s == null ? '–' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  const median = (a) => { const b = a.filter((x) => x != null).sort((x, y) => x - y); if (!b.length) return null; const m = b.length >> 1; return b.length % 2 ? b[m] : Math.round((b[m - 1] + b[m]) / 2); };
  let state = { data: null, ch: 'all', sort: 'published', asc: false };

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
      const id = (y.url.split('shorts/')[1] || '').slice(0, 11), f = byId[id];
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
    const t = (label, num, small, cls = '') => `<div class="tile"><div class="label">${label}</div><div class="num ${cls}">${num}</div><div class="small">${small}</div></div>`;
    $('#tiles').innerHTML = [
      t('Views, both channels', fmt(a.total + b.total), `${a.count + b.count} videos on 3 platforms`),
      t('Turns Out', fmt(a.total), `${a.count} videos · median ${fmt(a.med)} a video`, 'to'),
      t('Okay But How', fmt(b.total), `${b.count} videos · median ${fmt(b.med)} a video`, 'obh'),
      t('Followers', fmt(a.followers + b.followers), `Turns Out ${fmt(a.followers)} · Okay But How ${fmt(b.followers)}`),
      t('Stayed to watch', a.stayedAvg == null && b.stayedAvg == null ? '–' : `${Math.round(((a.stayedAvg || 0) * (a.stayedAvg ? 1 : 0) + (b.stayedAvg || 0) * (b.stayedAvg ? 1 : 0)) / ((a.stayedAvg ? 1 : 0) + (b.stayedAvg ? 1 : 0)))}%`, `YouTube average · good is ${GOOD_STAYED}%+`),
    ].join('');
  }

  function findings(d) {
    const out = [], add = (cls, html) => out.push(`<li class="${cls}">${html}</li>`);
    const all = d.videos.filter((v) => !v.note), name = (v) => `<b>${esc(v.title)}</b> <span class="dot ${CHS[v.channel]}"></span>`;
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
      const fol = PL.map((p) => `${p} ${fmt((s.c.followers || {})[p])}`).join(' · ');
      return `<div class="chcol ${cls}"><p class="chname ${cls}">${esc(s.c.name)}</p><p class="angle">${esc(s.c.angle)}</p>
        <div class="split">${PL.map((p) => `<span class="${CLS[p]}" style="width:${100 * s.by[p] / tot}%"></span>`).join('')}</div>
        <div class="splitlab">${PL.map((p) => `<span>${p} ${fmt(s.by[p])}</span>`).join('')}</div>
        <dl class="kv" style="margin-top:10px"><dt>Total views</dt><dd>${fmt(s.total)}</dd><dt>Videos</dt><dd>${s.count}</dd><dt>Median views a video</dt><dd>${fmt(s.med)}</dd>
        <dt>Best video</dt><dd>${s.best ? esc(s.best.title.slice(0, 34)) + ' · ' + fmt(s.best.total) : '–'}</dd><dt>Stayed to watch (YouTube avg)</dt><dd>${s.stayedAvg == null ? '–' : Math.round(s.stayedAvg) + '%'}</dd>
        <dt>Followers</dt><dd>${fol}</dd></dl>
        <p class="splitlab" style="margin-top:8px">${PL.map((p) => `<a href="${s.c.links[p]}" target="_blank" rel="noopener">${p}</a>`).join('')}</p></div>`;
    }).join('');
  }

  function growth(d) {
    const h = (d.history || []).filter((x) => x.turnsout && x.obh);
    const el = $('#growth-chart');
    if (h.length < 2) { el.innerHTML = '<p class="empty">The Mac started keeping count tonight. The line appears after the next update or two.</p>'; return; }
    const W = 900, H = 220, L = 52, R = 16, T = 12, B = 26;
    const tot = (x) => PL.reduce((s, p) => s + (x.views[p] || 0), 0);
    const pts = h.map((x) => ({ t: +new Date(x.t), a: tot(x.turnsout), b: tot(x.obh) }));
    const t0 = pts[0].t, t1 = pts[pts.length - 1].t || t0 + 1, max = Math.max(...pts.map((p) => Math.max(p.a, p.b))) * 1.08 || 1;
    const X = (t) => L + (W - L - R) * (t - t0) / Math.max(1, t1 - t0), Y = (v) => T + (H - T - B) * (1 - v / max);
    const line = (k) => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)},${Y(p[k]).toFixed(1)}`).join('');
    const ticks = [0, 0.5, 1].map((f) => Math.round(max * f / 1.08));
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${ticks.map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join('')}
      <path d="${line('a')}" fill="none" stroke="var(--to)" stroke-width="2.5"/><path d="${line('b')}" fill="none" stroke="var(--obh)" stroke-width="2.5"/>
      <circle cx="${X(t1)}" cy="${Y(pts[pts.length - 1].a)}" r="4" fill="var(--to)"/><circle cx="${X(t1)}" cy="${Y(pts[pts.length - 1].b)}" r="4" fill="var(--obh)"/>
      <text x="${L}" y="${H - 6}">${when(new Date(t0).toISOString())}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${when(new Date(t1).toISOString())}</text></svg>
      <div class="legend"><span><i style="background:var(--to)"></i>Turns Out</span><span><i style="background:var(--obh)"></i>Okay But How</span></div>`;
  }

  function rows(d) { return d.videos.filter((v) => state.ch === 'all' || v.channel === state.ch); }
  function sortKey(v, k) { return k === 'title' ? v.title.toLowerCase() : k === 'published' ? v.published : PL.includes(k) ? ((v[k] && v[k].views) ?? -1) : k === 'length' ? (v.lengthS ?? -1) : (v[k] ?? -1); }

  function chart(d) {
    // scale to the unpaid videos so one bought spike does not flatten the rest; its bar runs off the end
    const vs = [...rows(d)].sort((a, b) => b.total - a.total).slice(0, 14), max = Math.max(1, ...vs.filter((v) => !v.note).map((v) => v.total));
    $('#chart').innerHTML = vs.map((v) => `<div class="bar-row"><span class="name" title="${esc(v.title)}"><span class="dot ${CHS[v.channel]}"></span>${esc(v.title)}</span>
      <span class="bar">${PL.map((p) => `<span class="${CLS[p]}" style="width:${Math.min(100, 100 * ((v[p] && v[p].views) || 0) / max)}%"></span>`).join('')}</span><span class="total">${fmt(v.total)}${v.note ? ' <span class="tag">paid</span>' : ''}</span></div>`).join('');
  }

  function table(d) {
    const k = state.sort, vs = [...rows(d)].sort((a, b) => { const x = sortKey(a, k), y = sortKey(b, k); return (x < y ? -1 : x > y ? 1 : 0) * (state.asc ? 1 : -1); });
    const cell = (v, p) => { const x = v[p]; if (!x) return '<td class="n empty">–</td>'; return `<td class="n">${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${fmt(x.views)}</a>` : fmt(x.views)}</td>`; };
    $('#video-table tbody').innerHTML = vs.map((v) => `<tr><td class="title"><span class="dot ${CHS[v.channel]}"></span>${esc(v.title)}${v.note ? '<span class="tag">paid views</span>' : ''}<small>${v.channel === 'obh' ? 'Okay But How' : 'Turns Out'}</small></td>
      <td>${when(v.published)}</td>${PL.map((p) => cell(v, p)).join('')}<td class="n"><b>${fmt(v.total)}</b></td>
      <td class="n ${v.stayed == null || !v.stayed ? '' : v.stayed >= GOOD_STAYED ? 'good' : v.stayed < 50 ? 'weak' : ''}">${v.stayed ? v.stayed + '%' : '–'}</td>
      <td class="n">${v.watched ? mmss(v.watched) : '–'}</td><td class="n">${v.lengthS ? mmss(v.lengthS) : '–'}</td></tr>`).join('');
    document.querySelectorAll('th[data-sort]').forEach((th) => { th.classList.toggle('on', th.dataset.sort === k); th.classList.toggle('asc', th.dataset.sort === k && state.asc); });
  }

  function upcoming(d) {
    $('#upcoming').innerHTML = d.channels.map((c) => {
      const seen = new Set(), items = (c.upcoming || []).filter((u) => { const key = u.when + u.title; if (seen.has(key)) return false; seen.add(key); return true; }).slice(0, 8);
      return `<div class="chcol ${CHS[c.id]}"><p class="chname ${CHS[c.id]}">${esc(c.name)}</p><ul class="uplist" style="margin-top:8px">${items.length ? items.map((u) => `<li><time>${when(u.when)}</time> ${esc(u.title)} ${u.status === 'To be made' ? '<span class="chip tobemade">to be made</span>' : ''}</li>`).join('') : '<li class="empty">Nothing scheduled yet.</li>'}</ul></div>`;
    }).join('');
  }

  function render() {
    const d = state.data; if (!d) return;
    tiles(d); findings(d); compare(d); growth(d); chart(d); table(d); upcoming(d);
    const ck = d.channels.flatMap((c) => Object.values(c.checked || {})).filter(Boolean).sort();
    $('#freshness').textContent = `Turns Out + Okay But How · numbers from the Mac ${ago(d.generatedAt)} · YouTube feed ${ago(d.feedCheckedAt)}`;
    $('#links').innerHTML = `<a href="./">Turns Out dashboard</a><a href="https://kaustin923.github.io/okay-but-how-dashboard/">Okay But How film page</a>`;
  }

  async function refresh(manual) {
    const btn = $('#refresh'); btn.disabled = true; if (manual) $('#feedback').textContent = 'Reading the latest numbers…';
    const [data, f1, f2] = await Promise.all([file('main', 'analytics.json'), file('live-data', 'youtube.json'), file('live-data', 'youtube-obh.json')]);
    if (data) { state.data = merge(data, [f1, f2]); render(); $('#feedback').textContent = manual ? `Updated ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : ''; }
    else $('#feedback').textContent = 'Could not reach GitHub. Check the connection and press Refresh again.';
    btn.disabled = false;
  }

  document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => {
    state.ch = b.dataset.ch; document.querySelectorAll('.seg button').forEach((x) => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
    chart(state.data); table(state.data);
  }));
  document.querySelectorAll('th[data-sort]').forEach((th) => { th.tabIndex = 0; const go = () => { const k = th.dataset.sort; state.asc = state.sort === k ? !state.asc : k === 'title'; state.sort = k; table(state.data); }; th.addEventListener('click', go); th.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  $('#refresh').addEventListener('click', () => refresh(true));
  refresh(false); setInterval(() => refresh(false), 5 * 60 * 1000);
})();
