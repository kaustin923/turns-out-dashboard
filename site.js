// site.js: the light/dark switch, remembered in this browser (the system setting until it is used). The theme is first
// applied by the one-line script in the page's <head>, before paint. Charts use CSS colours, so they follow at once.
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
})();
