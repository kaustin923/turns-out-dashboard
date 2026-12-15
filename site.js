// site.js: what both pages share. The light/dark switch (remembered in this browser; the system setting until it is
// used) and the current tab. The theme is first applied by the one-line script in each page's <head>, before paint.
(() => {
  const root = document.documentElement;
  const sys = () => (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const current = () => root.dataset.theme || sys();
  const btn = document.getElementById("theme");
  const label = () => { if (btn) btn.setAttribute("aria-label", current() === "dark" ? "Switch to light mode" : "Switch to dark mode"); };
  if (btn) btn.addEventListener("click", () => {
    const next = current() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) { /* private window: the choice lasts until the page closes */ }
    label();
  });
  label();
  // tabs: index.html shows both channels, or one channel when the address ends in #obh or #turnsout
  const mark = () => {
    const page = location.pathname.endsWith("turnsout.html") ? "turnsout.html" : "index";
    document.querySelectorAll(".tabs a").forEach((a) => {
      const t = a.dataset.tab, on = page === "turnsout.html" ? t === "turnsout" : (location.hash === "#obh" ? t === "obh" : t === "both");
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  };
  addEventListener("hashchange", mark); mark();
})();
