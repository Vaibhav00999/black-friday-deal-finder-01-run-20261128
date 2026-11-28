// DealVerdict — shared app core. The variant's app.js passes its own
// render functions (its listHtml decides the layout); this file owns state,
// routing, the saved list and events, the same for every variant.
export function startApp(fns) {
  const app = document.getElementById("app");
  const state = { q: "", category: "All", store: "All", verdict: "All", sort: "score" };

  const saved = new Set();
  try {
    const raw = localStorage.getItem("dealverdict-saved");
    if (raw) for (const id of JSON.parse(raw)) saved.add(id);
  } catch { /* private mode or no storage — saved just does not persist */ }

  function persistSaved() {
    try { localStorage.setItem("dealverdict-saved", JSON.stringify([...saved])); } catch { /* ignore */ }
  }

  function updateSavedCount() {
    const el = document.getElementById("saved-count");
    if (el) el.textContent = saved.size === 0 ? "" : `(${saved.size})`;
  }

  function setNav(view) {
    for (const a of document.querySelectorAll(".nav a")) {
      const target = a.getAttribute("href");
      const isCurrent =
        (view === "list" && target === "#/") ||
        (view === "saved" && target === "#/saved") ||
        (view === "about" && target === "#/about");
      if (isCurrent) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
  }

  function route() {
    const hash = location.hash || "#/";
    const parts = hash.replace(/^#\/?/, "").split("/");
    const view = parts[0] === "deal" ? "deal" : parts[0] === "saved" ? "saved" : parts[0] === "about" ? "about" : "list";
    const baseTitle = "DealVerdict — Black Friday 2026: 36 checked deals, scored";
    if (view === "deal") {
      app.innerHTML = fns.dealHtml(parts[1] || "", saved);
      const heading = app.querySelector(".detail h1");
      document.title = heading ? `${heading.textContent} · DealVerdict` : baseTitle;
    } else if (view === "saved") {
      app.innerHTML = fns.savedHtml(saved);
      document.title = `Saved deals · DealVerdict`;
    } else if (view === "about") {
      app.innerHTML = fns.aboutHtml();
      document.title = `How we score · DealVerdict`;
    } else {
      app.innerHTML = fns.listHtml(state, saved);
      document.title = baseTitle;
    }
    setNav(view);
    updateSavedCount();
    window.scrollTo(0, 0);
  }

  // Re-render only the results block, so typing in search keeps focus.
  function refreshResults() {
    const box = document.getElementById("results");
    if (box) box.innerHTML = fns.resultsHtml(fns.applyFilters(state), saved);
  }

  app.addEventListener("input", (e) => {
    if (e.target.id === "q") {
      state.q = e.target.value;
      refreshResults();
    }
  });

  app.addEventListener("change", (e) => {
    const map = { "f-category": "category", "f-store": "store", "f-verdict": "verdict", "f-sort": "sort" };
    const key = map[e.target.id];
    if (key) {
      state[key] = e.target.value;
      refreshResults();
    }
  });

  app.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action='save']");
    if (!btn) return;
    const id = btn.getAttribute("data-id");
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    persistSaved();
    updateSavedCount();
    // Re-render the current view so every copy of the button agrees.
    route();
  });

  window.addEventListener("hashchange", route);

  // Headless-test hook: the current view's state, for assertions.
  window.__app = {
    state,
    saved,
    view: () => (location.hash || "#/").replace(/^#\/?/, "").split("/")[0] || "list",
    filtered: () => fns.applyFilters(state),
  };

  route();
}
