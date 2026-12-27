// Progressive enhancements. The page is fully readable without JS.
(function () {
  "use strict";

  // ---- Light / dark. The inline script in <head> picked the starting theme;
  // here the button flips it for this tab, and the page keeps following the
  // system setting until the visitor makes a choice.
  const root = document.documentElement;
  const toggle = document.querySelector(".theme-toggle");
  const tint = document.querySelector('meta[name="theme-color"]');
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const saved = () => {
    try {
      return sessionStorage.getItem("theme");
    } catch (e) {
      return null;
    }
  };
  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    if (tint) tint.content = theme === "dark" ? "#11161d" : "#fbfcfe";
    toggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    toggle.title = toggle.getAttribute("aria-label");
  };
  applyTheme(root.dataset.theme === "dark" ? "dark" : "light");
  toggle.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      sessionStorage.setItem("theme", next);
    } catch (e) {}
  });
  system.addEventListener("change", (e) => {
    if (!saved()) applyTheme(e.matches ? "dark" : "light");
  });

  // ---- Email: assembled here so the address is not in the HTML for scrapers.
  // A mailto link does nothing visible when no mail app is set up, so a click
  // also copies the address and shows it in a small bubble under the icon.
  document.querySelectorAll("a[data-user][data-domain]").forEach((a) => {
    const addr = a.dataset.user + "@" + a.dataset.domain;
    a.href = "mailto:" + addr;
    a.title = addr;

    const wrap = document.createElement("span");
    wrap.className = "mail-wrap";
    a.replaceWith(wrap);
    const tip = document.createElement("span");
    tip.className = "mail-tip";
    tip.setAttribute("role", "status");
    wrap.append(a, tip);

    let timer;
    const show = (copied) => {
      tip.textContent = addr;
      if (copied) {
        const note = document.createElement("span");
        note.className = "mail-tip-note";
        note.textContent = "Copied";
        tip.append(note);
      }
      tip.classList.add("show");
      clearTimeout(timer);
      timer = setTimeout(() => tip.classList.remove("show"), 5000);
    };
    a.addEventListener("click", () => {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(addr).then(() => show(true), () => show(false));
      } else {
        show(false);
      }
    });
    document.addEventListener("click", (e) => {
      if (!wrap.contains(e.target)) tip.classList.remove("show");
    });
  });

  // ---- Long author lists: keep the first 6 names (or up to your own name),
  // fold the middle into a clickable "…", keep the last author.
  const SHOW = 6;
  const MIN_HIDDEN = 4;
  document.querySelectorAll(".authors").forEach((el) => {
    const names = el.innerHTML.split(/,\s*/);
    const me = names.findIndex((n) => n.includes("<b>"));
    const keep = Math.max(SHOW, me + 1);
    const hidden = names.length - keep - 1;
    if (hidden < MIN_HIDDEN) return;
    const full = el.innerHTML;
    el.innerHTML =
      names.slice(0, keep).join(", ") +
      ', <button class="fold" type="button" title="Show all ' + names.length + ' authors">…</button>, ' +
      names[names.length - 1];
    el.querySelector(".fold").addEventListener("click", () => {
      el.innerHTML = full;
    });
  });

  // ---- Abstract toggles.
  document.querySelectorAll("button[data-abs]").forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
    });
  });

  // ---- GitHub stars (live, cached for an hour; silently skipped on failure).
  const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n));
  const repos = new Set([...document.querySelectorAll(".stars[data-repo]")].map((s) => s.dataset.repo));
  repos.forEach((repo) => {
    const key = "stars:" + repo;
    const fill = (n) =>
      document.querySelectorAll('.stars[data-repo="' + repo + '"]').forEach((s) => {
        s.textContent = "★ " + fmt(n);
      });
    try {
      const hit = JSON.parse(sessionStorage.getItem(key) || "null");
      if (hit && Date.now() - hit.t < 3600e3) return fill(hit.n);
    } catch (e) {}
    fetch("https://api.github.com/repos/" + repo)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        fill(d.stargazers_count);
        try {
          sessionStorage.setItem(key, JSON.stringify({ n: d.stargazers_count, t: Date.now() }));
        } catch (e) {}
      })
      .catch(() => {});
  });
})();
