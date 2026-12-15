// Turns Out's page (turnsout.html). Reads data.json (the plan, posts, links and the numbers that need a login, published by the Mac)
// and youtube.json (YouTube views and likes, read by GitHub every 15 minutes). Refresh re-reads both straight from
// GitHub, so a new reading shows without waiting for the site to rebuild. No server and no AI.
(() => {
  "use strict";
  const REPO = "kaustin923/turns-out-dashboard";
  const PLATFORMS = ["YouTube", "TikTok", "Instagram"], CLS = { YouTube: "yt", TikTok: "tt", Instagram: "ig" };
  const GOOD_STAYED = 60;   // stayed-to-watch share YouTube creators treat as healthy
  const $ = (s) => document.querySelector(s);
  const fmt = new Intl.NumberFormat("en-US");
  const n = (v) => (v === null || v === undefined || v === "" ? null : Number(v));
  const show = (v) => (v === null ? "–" : fmt.format(v));
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const link = (href, text, cls) => { const a = el("a", cls, text); if (/^https:\/\//.test(href || "")) { a.href = href; a.target = "_blank"; a.rel = "noopener"; } return a; };
  const ago = (iso) => { if (!iso) return "never"; const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " days ago"; };
  const localDay = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const clock = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  async function readJson(url) {
    const u = new URL(url, document.baseURI); u.searchParams.set("v", Date.now());
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 9000);
    try {
      const r = await fetch(u, { cache: "no-store", credentials: "omit", signal: ctl.signal, headers: url.includes("api.github.com") ? { Accept: "application/vnd.github.raw+json" } : {} });
      if (!r.ok) throw Error(r.status); return await r.json();
    } finally { clearTimeout(t); }
  }
  // newest copy first (GitHub's API), then the raw file, then the copy the site was built with
  async function branchFile(ref, file) {
    for (const url of ["https://api.github.com/repos/" + REPO + "/contents/" + file + "?ref=" + ref, "https://raw.githubusercontent.com/" + REPO + "/" + ref + "/" + file, ref === "main" ? file : null]) {
      if (!url) continue; try { return await readJson(url); } catch (e) { /* try the next copy */ }
    }
    return null;
  }

  function merge(data, yt) {
    const feed = new Map(((yt && yt.videos) || []).map((v) => [v.id, v]));
    const now = new Date();
    for (const p of data.posts) {
      p.whenDate = p.when ? new Date(p.when) : null;
      if (p.platform === "YouTube" && p.ytId && feed.has(p.ytId)) {
        const f = feed.get(p.ytId); p.status = "Public"; p.views = Math.max(n(f.views) || 0, n(p.studioViews) || 0); p.likes = n(f.likes);
      } else if (p.platform === "YouTube" && n(p.studioViews) !== null) p.views = n(p.studioViews);
      if (p.status === "Scheduled" && p.whenDate && p.whenDate <= now && p.platform !== "YouTube") p.status = "Public";
      if (p.status === "Planned" && p.whenDate && p.whenDate <= now) p.status = "Due";
      p.views = n(p.views);
    }
    const videos = new Map();
    for (const p of data.posts) {
      if (p.video === "To be made") continue;
      const k = p.video; if (!videos.has(k)) videos.set(k, { video: k, title: p.title, posts: {}, first: null });
      const v = videos.get(k); v.posts[p.platform] = p; if (p.title) v.title = p.title;
      if (p.status === "Public" && p.whenDate && (!v.first || p.whenDate < v.first)) v.first = p.whenDate;
    }
    for (const v of videos.values()) {
      const vals = PLATFORMS.map((pl) => (v.posts[pl] && v.posts[pl].status === "Public" ? v.posts[pl].views : null));
      v.total = vals.some((x) => x !== null) ? vals.reduce((a, b) => a + (b || 0), 0) : null;
      const y = v.posts.YouTube || {}; v.stayed = n(y.stayed); v.avgView = n(y.avgView); v.length = null;
      const tt = v.posts.TikTok || {}; if (tt.length) { const [m, s] = tt.length.split(":").map(Number); v.length = m * 60 + s; }
      v.hours = v.first ? Math.max(0.25, (now - v.first) / 3600000) : null;
      v.perHour = v.total !== null && v.hours ? v.total / v.hours : null;
    }
    return { data, yt, videos: [...videos.values()] };
  }

  function tiles({ data, videos }) {
    const box = $("#tiles"); box.replaceChildren();
    const live = data.posts.filter((p) => p.status === "Public");
    const sum = (pl) => live.filter((p) => p.platform === pl).reduce((a, p) => a + (p.views || 0), 0);
    const today = localDay(new Date()), mine = data.posts.filter((p) => p.day === today);
    const followers = PLATFORMS.map((pl) => n((data.followers || {})[pl]));
    const add = (label, num, small) => { const t = el("div", "tile"); t.append(el("div", "label", label), el("div", "num", num)); if (small) t.append(el("div", "small", small)); box.append(t); };
    add("Total views", show(PLATFORMS.reduce((a, pl) => a + sum(pl), 0)), live.length + " posts public");
    add("YouTube views", show(sum("YouTube")), live.filter((p) => p.platform === "YouTube").length + " Shorts");
    add("TikTok views", show(sum("TikTok")), live.filter((p) => p.platform === "TikTok").length + " posts");
    add("Instagram plays", show(sum("Instagram")), live.filter((p) => p.platform === "Instagram").length + " Reels");
    add("Followers", show(followers.reduce((a, b) => a + (b || 0), 0)), PLATFORMS.map((pl, i) => pl + " " + show(followers[i])).join(" · "));
    add("Today", mine.filter((p) => p.status === "Public").length + " / " + mine.length, mine.filter((p) => p.status === "Scheduled").length + " scheduled, " + mine.filter((p) => p.status === "Due").length + " due");
  }

  function findings({ data, videos }) {
    const ul = $("#findings"); ul.replaceChildren();
    const li = (...parts) => { const l = el("li"); for (const p of parts) l.append(typeof p === "string" ? document.createTextNode(p) : p); ul.append(l); };
    const b = (t, cls) => el("b", cls, t);
    const out = videos.filter((v) => v.total !== null);
    if (!out.length) { li("Nothing is public yet."); return; }
    const best = [...out].sort((a, b2) => b2.total - a.total)[0];
    li("Most watched: ", b(best.video), " with ", b(show(best.total)), " views across platforms" + (best.perHour ? ", about " + show(Math.round(best.perHour)) + " an hour since it went up." : "."));
    const fastest = [...out].filter((v) => v.hours >= 0.5).sort((a, b2) => b2.perHour - a.perHour)[0];
    if (fastest && fastest !== best) li("Fastest right now: ", b(fastest.video), " at about ", b(show(Math.round(fastest.perHour))), " views an hour.");
    const live = data.posts.filter((p) => p.status === "Public"), tot = live.reduce((a, p) => a + (p.views || 0), 0);
    if (tot) li("Where the views come from: ", ...PLATFORMS.flatMap((pl, i) => { const s = live.filter((p) => p.platform === pl).reduce((a, p) => a + (p.views || 0), 0); return [b(pl + " " + Math.round((100 * s) / tot) + "%"), i < 2 ? ", " : "."]; }));
    const held = out.filter((v) => v.stayed !== null).sort((a, b2) => b2.stayed - a.stayed);
    if (held.length) li("How many the YouTube feed held (stayed to watch, " + GOOD_STAYED + "% is good): ", ...held.flatMap((v, i) => [v.video + " ", b(v.stayed + "%", v.stayed >= GOOD_STAYED ? "good" : "weak"), i < held.length - 1 ? ", " : "."]));
    const watched = out.filter((v) => v.avgView && v.length);
    if (watched.length) li("Of those who stayed, how much they watched: ", ...watched.flatMap((v, i) => [v.video + " ", b(Math.round((100 * v.avgView) / v.length) + "%"), " (" + v.avgView + " of " + v.length + " s)", i < watched.length - 1 ? ", " : "."]));
    const due = data.posts.filter((p) => p.status === "Due");
    if (due.length) li(b(due.length + " posts are due and not up: ", "weak"), due.map((p) => p.platform + " " + p.video).join(", ") + ".");
    const zeroTT = out.filter((v) => v.posts.TikTok && v.posts.TikTok.status === "Public" && v.posts.TikTok.views === 0 && v.hours > 2);
    if (zeroTT.length) li("On TikTok, ", b(zeroTT.map((v) => v.video).join(", ")), " still show 0 views after two hours. New accounts often wait for TikTok's review before videos are shown.");
  }

  function chart({ videos }) {
    const box = $("#chart"); box.replaceChildren();
    const rows = videos.filter((v) => v.total).sort((a, b) => b.total - a.total);
    if (!rows.length) { box.append(el("p", "empty", "No views yet.")); return; }
    const leg = el("div", "legend"); [["yt", "YouTube"], ["tt", "TikTok"], ["ig", "Instagram"]].forEach(([c, t]) => { const s = el("span"); const i = el("i"); i.style.background = "var(--" + c + ")"; s.append(i, t); leg.append(s); }); box.append(leg);
    const max = Math.max(...rows.map((r) => r.total));
    for (const v of rows) {
      const r = el("div", "bar-row"), bar = el("div", "bar");
      [["YouTube", "yt"], ["TikTok", "tt"], ["Instagram", "ig"]].forEach(([pl, c]) => { const p = v.posts[pl]; const val = p && p.status === "Public" ? p.views || 0 : 0; if (val) { const s = el("span", c); s.style.width = (100 * val) / max + "%"; s.title = pl + " " + fmt.format(val); bar.append(s); } });
      r.append(el("span", "name", v.video), bar, el("span", "total", show(v.total))); box.append(r);
    }
  }

  function videoTable({ videos }) {
    const tb = $("#video-table tbody"); tb.replaceChildren();
    const rows = videos.filter((v) => v.first).sort((a, b) => b.first - a.first);
    if (!rows.length) { const tr = el("tr"); const td = el("td", "empty", "Nothing is public yet."); td.colSpan = 8; tr.append(td); tb.append(tr); return; }
    for (const v of rows) {
      const tr = el("tr"), t = el("td", "title"), id = (v.posts.YouTube || {}).ytId;
      if (id) { const im = el("img", "tthumb"); im.alt = ""; im.loading = "lazy"; im.src = "https://i.ytimg.com/vi/" + id + "/hq720.jpg"; im.onerror = () => { if (!im.dataset.f) { im.dataset.f = 1; im.src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"; } }; t.append(im); }
      t.append(link((v.posts.YouTube || {}).url, v.title || v.video), el("small", null, v.video + " · up since " + clock(v.first) + (localDay(v.first) === localDay(new Date()) ? "" : ", " + v.first.toLocaleDateString("en-US", { month: "short", day: "numeric" }))));
      tr.append(t);
      for (const pl of PLATFORMS) {
        const p = v.posts[pl], td = el("td", "n");
        if (p && p.status === "Public") { const c = link(p.url, "", "pc " + CLS[pl]); c.append(el("span", "pdot"), document.createTextNode(show(p.views))); td.append(c); }
        else td.textContent = p ? p.status : "–";
        tr.append(td);
      }
      tr.append(el("td", "n", show(v.total)));
      const st = el("td", "n"); if (v.stayed !== null) st.append(el("span", v.stayed >= GOOD_STAYED ? "good" : "weak", v.stayed + "%")); else st.textContent = "–"; tr.append(st);
      tr.append(el("td", "n", v.avgView ? v.avgView + (v.length ? " of " + v.length : "") : "–"), el("td", "n", v.perHour ? show(Math.round(v.perHour)) : "–"));
      tb.append(tr);
    }
  }

  function schedule({ data }) {
    const tb = $("#schedule-table tbody"); tb.replaceChildren();
    const today = localDay(new Date());
    const slots = new Map();
    for (const p of data.posts) { if (p.day < today) continue; const k = p.day + " " + p.slot; if (!slots.has(k)) slots.set(k, { day: p.day, slot: p.slot, video: p.video, title: p.title, posts: {} }); slots.get(k).posts[p.platform] = p; }
    let lastDay = null;
    for (const s of [...slots.values()].sort((a, b) => (a.day + a.slot).localeCompare(b.day + b.slot))) {
      const tr = el("tr", (s.day === today ? "today " : "") + (s.day !== lastDay ? "day" : ""));
      const when = new Date(s.day + "T" + s.slot + ":00");
      tr.append(el("td", "n", (s.day !== lastDay ? (s.day === today ? "Today " : when.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) + " ") : "") + clock(when)));
      const t = el("td", "title", s.title || s.video); tr.append(t);
      for (const pl of PLATFORMS) {
        const p = s.posts[pl], td = el("td");
        // "Posting": the scheduler started it and could not confirm it went out; shown as a warning to check by hand
        if (p) { const st = p.status === "Posting" ? "Check" : p.status || ""; const c = link(p.status === "Public" ? p.url : null, st, "chip " + (p.status === "Posting" ? "due" : st.toLowerCase().replace(/[^a-z]/g, ""))); if (p.status === "Posting") c.title = p.note || "Started but not confirmed: check it by hand"; if (p.status === "Public" && p.views !== null) c.append(el("span", "v", show(p.views))); td.append(c); }
        tr.append(td);
      }
      tb.append(tr); lastDay = s.day;
    }
  }

  function notes({ data }) {
    const ol = $("#notes-list"); ol.replaceChildren();
    for (const r of [...(data.retro || [])].reverse()) { const li = el("li", (r.kind || "").toLowerCase()); li.append(el("div", "meta", r.date + " · " + r.kind), el("div", null, r.text)); if (r.evidence) li.append(el("div", "ev", "Evidence: " + r.evidence)); ol.append(li); }
    const ul = $("#needs-list"); ul.replaceChildren();
    for (const r of data.needs || []) { const li = el("li", null, r.item); if (r.why) li.append(el("small", null, r.why)); ul.append(li); }
    if (!(data.needs || []).length) ul.append(el("li", "empty", "Nothing right now."));
    const p = $("#links"); p.replaceChildren(); const an = el("a", null, "Both channels: analytics and findings"); an.href = "./"; p.append(an);
  }

  let busy = false;
  async function refresh(manual) {
    if (busy) return; busy = true;
    const btn = $("#refresh"); btn.disabled = true; btn.querySelector(".label").textContent = "Refreshing…"; $("#feedback").textContent = "";
    try {
      const [data, yt] = await Promise.all([branchFile("main", "data.json"), branchFile("live-data", "youtube.json")]);
      if (!data) throw Error("no data");
      const m = merge(data, yt);
      tiles(m); findings(m); chart(m); videoTable(m); schedule(m); notes(m);
      const c = data.checked || {};
      $("#freshness").textContent = "YouTube views " + ago(yt && yt.checkedAt) + " · TikTok and Instagram " + ago(c.TikTok || c.Instagram) + " · plan " + ago(data.generatedAt);
      if (manual) $("#feedback").textContent = "Updated " + clock(new Date()) + ".";
    } catch (e) {
      $("#feedback").textContent = "Couldn't refresh. The last numbers are still shown.";
    } finally { busy = false; btn.disabled = false; btn.querySelector(".label").textContent = "Refresh"; }
  }
  $("#refresh").addEventListener("click", () => refresh(true));
  refresh(false);
  setInterval(() => { if (document.visibilityState === "visible") refresh(false); }, 5 * 60 * 1000);
})();
