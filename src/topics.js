import { createIcons, Moon, Search, Sun } from "lucide";
import catalog from "../data/profiles-catalog.json";
import assignments from "../data/profile-assignments.json";
import boundStatus from "../data/profile-bound-status.json";
import difficultyEstimates from "../data/profile-difficulty.json";
import "./topics.css";

// Resolve navigation from the site root for the shared single-file build.
const base = new URL(import.meta.env.BASE_URL, window.location.origin).pathname;
const geometryLabels = { SC: "Strongly convex", C: "Convex", NC: "Nonconvex", PL: "PL condition" };
const boundLabels = {
  "open-missing-lb": "Open",
  "open-gap": "Open",
  conditional: "Conditional match",
  matched: "Matched",
};
const missingLowerBound = { status: "open-missing-lb", note: "Missing applicable LB." };
const difficultyLabels = {
  1: "Direct adaptation",
  2: "Limited extension",
  3: "Substantial extension",
  4: "Major new technique",
  5: "Open-ended research",
};
const unavailableProfiles = new Set(catalog.unavailableProfiles);
const profiles = catalog.profiles.map((profile) => {
  const tags = profile.tag.split("-");
  const people = assignments[profile.id] || [];
  const description = [
    geometryLabels[tags[1]],
    tags.includes("SM") ? "Smooth" : "Nonsmooth",
    tags.includes("TV") ? "Time-varying network" : "Static network",
    ...(tags.includes("COMP") ? ["Composite objective"] : []),
  ].join(" · ");
  const bound = boundStatus[profile.id] || missingLowerBound;
  const difficulty = difficultyEstimates[profile.id];
  const assignmentStatus = people.length ? "assigned" : unavailableProfiles.has(profile.id) ? "unavailable" : "unassigned";
  return { ...profile, tags, people, description, bound, difficulty, assignmentStatus };
});

function isOpen(profile) {
  return profile.bound.status.startsWith("open-");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  })[character]);
}

function profileRow(profile) {
  return `<tr id="setting-${profile.id}" data-profile="${profile.id}" data-bound-status="${profile.bound.status}" data-assignment-status="${profile.assignmentStatus}">
    <td class="topic-id" data-label="ID"><a href="#setting-${profile.id}" aria-label="Setting ${profile.id}">${profile.id}</a></td>
    <td data-label="Setting">
      <p class="topic-description">${escapeHtml(profile.description)}</p>
      <code class="topic-tag">${escapeHtml(profile.tag)}</code>
      <p class="topic-rows">Table rows ${profile.sourceRows.join(", ")}</p>
    </td>
    <td data-label="Standard measure">${escapeHtml(profile.measure)}</td>
    <td data-label="Literature status">
      <span class="topic-bound-label topic-bound-${profile.bound.status}">${boundLabels[profile.bound.status]}</span>
      ${profile.bound.note ? `<p class="topic-bound-note">${escapeHtml(profile.bound.note)}</p>` : ""}
    </td>
    <td data-label="Difficulty">${profile.difficulty
      ? `<span class="topic-difficulty topic-difficulty-${profile.difficulty.score}" aria-label="Estimated difficulty ${profile.difficulty.score} out of 5, ${difficultyLabels[profile.difficulty.score]}"><strong>${profile.difficulty.score}</strong><span>/ 5</span></span>
        <p class="topic-bound-note">${escapeHtml(profile.difficulty.note)}</p>`
      : '<span class="topic-difficulty-unrated">Not rated</span>'}</td>
    <td data-label="Assignee"><div class="topic-assignees">${profile.people.length
      ? profile.people.map((name) => `<span class="topic-person"><span class="topic-person-dot" aria-hidden="true"></span>${escapeHtml(name)}</span>`).join("")
      : profile.assignmentStatus === "unavailable"
        ? '<span class="topic-unavailable">Unavailable</span>'
        : '<span class="topic-unassigned">Unassigned</span>'}</div></td>
  </tr>`;
}

export function renderTopics(app) {
  document.body.classList.add("topics-page");
  document.documentElement.lang = "en";
  document.title = "Open Questions · OptBound";
  document.querySelector('link[rel="canonical"]').href = "https://optbound.reaslab.io/topics/";
  document.querySelector('meta[name="description"]').content = "Browse decentralized optimization settings, literature status, estimated difficulty and topic assignments.";
  const assigned = profiles.filter((profile) => profile.assignmentStatus === "assigned").length;
  const unassigned = profiles.filter((profile) => profile.assignmentStatus === "unassigned").length;
  const unavailable = profiles.filter((profile) => profile.assignmentStatus === "unavailable").length;
  const open = profiles.filter(isOpen).length;
  const conditional = profiles.filter((profile) => profile.bound.status === "conditional").length;
  const people = [...new Set(profiles.flatMap((profile) => profile.people))].sort((a, b) => a.localeCompare(b, "zh-CN"));

  app.innerHTML = `
    <header class="topbar topics-topbar">
      <div class="topbar-inner">
        <a class="brand" href="${base}" aria-label="OptBound home"><span class="brand-mark">Opt</span><span class="brand-name">Bound</span></a>
        <nav class="main-nav" aria-label="Primary navigation">
          <a href="${base}#table">Benchmark</a>
          <a href="${base}topics/" aria-current="page">Open Questions</a>
        </nav>
        <div class="topbar-actions"><button class="icon-button" id="theme-toggle" type="button" aria-label="Switch to dark theme" title="Switch theme"><i data-lucide="sun" class="theme-icon-light"></i><i data-lucide="moon" class="theme-icon-dark"></i></button></div>
      </div>
    </header>
    <main>
      <section class="topics-hero">
        <div class="content-width">
          <p class="topics-breadcrumb"><a href="${base}">OptBound</a><span aria-hidden="true"> / </span>Decentralized Optimization</p>
          <div class="topics-heading">
            <p class="section-kicker">Settings & assignments</p><h1>Open Questions</h1>
          </div>
          <p class="topics-intro">Literature status reflects the reviewed benchmark. Open settings lack an applicable LB or have a non-logarithmic gap. Conditional matches have restricted assumptions. Matched includes logarithmic differences. Unavailable indicates a pending profile.</p>
          <p class="topics-intro topics-difficulty-intro">Difficulty is a provisional score for proving matching LB and UB under the full setting, relative to the reviewed literature. 1 is direct adaptation and 5 requires substantial new theory.</p>
          <div class="topics-stats" aria-label="Settings overview">
            <div class="topic-stat"><strong>${profiles.length}</strong><span>Settings</span></div>
            <div class="topic-stat"><strong class="topic-open-count">${open}</strong><span>Open</span></div>
            <div class="topic-stat"><strong>${conditional}</strong><span>Conditional</span></div>
            <div class="topic-stat"><strong>${assigned}</strong><span>Assigned</span></div>
            <div class="topic-stat"><strong class="topic-unassigned-count">${unassigned}</strong><span>Unassigned</span></div>
            <div class="topic-stat"><strong class="topic-unavailable-count">${unavailable}</strong><span>Unavailable</span></div>
          </div>
        </div>
      </section>
      <section class="content-width topics-panel" aria-label="Settings">
        <form class="topics-toolbar" role="search" aria-label="Filter settings">
          <label class="search-field topics-search"><i data-lucide="search" aria-hidden="true"></i><span class="sr-only">Search by ID, tag or name</span><input id="topic-search" type="search" placeholder="Search settings…" autocomplete="off"></label>
          <div class="topics-selects">
            <label class="topics-filter"><span>Geometry</span><select id="topic-geometry"><option value="">All</option><option value="SC">Strongly convex (SC)</option><option value="C">Convex (C)</option><option value="NC">Nonconvex (NC)</option><option value="PL">PL condition</option></select></label>
            <label class="topics-filter"><span>Network</span><select id="topic-network"><option value="">All</option><option value="STAT">Static (STAT)</option><option value="TV">Time-varying (TV)</option></select></label>
            <label class="topics-filter"><span>Literature status</span><select id="topic-bounds"><option value="">All</option><option value="open">Open</option><option value="open-missing-lb">Missing LB</option><option value="open-gap">Non-log gap</option><option value="conditional">Conditional match</option><option value="matched">Matched</option></select></label>
            <label class="topics-filter"><span>Difficulty</span><select id="topic-difficulty"><option value="">All</option>${Object.entries(difficultyLabels).map(([score, label]) => `<option value="${score}">${score} – ${label}</option>`).join("")}<option value="unrated">Not rated</option></select></label>
            <label class="topics-filter"><span>Assignee</span><select id="topic-person"><option value="">All</option><option value="unassigned">Unassigned</option>${people.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("")}</select></label>
          </div>
          <div class="topics-status-tabs" role="group" aria-label="Assignment status">
            <button type="button" data-status="all" aria-pressed="true">All <span>${profiles.length}</span></button>
            <button type="button" data-status="unassigned" aria-pressed="false">Unassigned <span>${unassigned}</span></button>
            <button type="button" data-status="assigned" aria-pressed="false">Assigned <span>${assigned}</span></button>
            <button type="button" data-status="unavailable" aria-pressed="false">Unavailable <span>${unavailable}</span></button>
          </div>
        </form>
        <div class="topics-results-bar"><p id="topic-count" role="status" aria-live="polite"></p><button type="button" id="topic-reset">Clear filters</button></div>
        <div class="topics-table-wrap">
          <table class="topics-table">
            <caption class="sr-only">Decentralized optimization settings, standard measures, literature status, estimated difficulty and assignees</caption>
            <thead><tr><th scope="col">ID</th><th scope="col">Setting</th><th scope="col">Standard measure</th><th scope="col">Literature status</th><th scope="col">Difficulty (est.)</th><th scope="col">Assignee</th></tr></thead>
            <tbody id="topics-body"></tbody>
          </table>
          <div class="topics-empty" id="topic-empty" hidden><strong>No matching settings</strong><p>Try another keyword or clear the filters to see all settings.</p><button class="command-button secondary" type="button" id="topic-empty-reset">Clear filters</button></div>
        </div>
      </section>
    </main>
    <footer class="topics-footer"><div class="content-width footer-inner"><span class="optbound-wordmark"><span class="brand-mark">Opt</span><span class="brand-name">Bound</span></span><a href="${base}#table">Back to benchmark</a></div></footer>`;

  const controls = {
    q: document.querySelector("#topic-search"),
    geometry: document.querySelector("#topic-geometry"),
    network: document.querySelector("#topic-network"),
    bounds: document.querySelector("#topic-bounds"),
    difficulty: document.querySelector("#topic-difficulty"),
    person: document.querySelector("#topic-person"),
  };
  const params = new URLSearchParams(window.location.search);
  for (const [key, control] of Object.entries(controls)) {
    control.value = params.get(key) || "";
    if (control instanceof HTMLSelectElement && control.selectedIndex < 0) control.value = "";
  }
  let status = ["all", "unassigned", "assigned", "unavailable"].includes(params.get("status")) ? params.get("status") : "all";
  if (controls.person.value === "unassigned") status = "unassigned";

  function filterProfiles() {
    // Both controls share the same unassigned filter and URL.
    if (status === "unassigned") controls.person.value = "unassigned";
    else if (status === "unavailable" || controls.person.value === "unassigned") controls.person.value = "";
    const person = status === "unassigned" ? "" : controls.person.value;
    const terms = controls.q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const visible = profiles.filter((profile) => {
      const text = [profile.id, profile.tag, profile.description, profile.measure, boundLabels[profile.bound.status], profile.bound.note, profile.difficulty?.note, profile.assignmentStatus, ...profile.people, ...profile.sourceRows].join(" ").toLowerCase();
      return terms.every((term) => text.includes(term))
        && (!controls.geometry.value || profile.tags[1] === controls.geometry.value)
        && (!controls.network.value || profile.tags.includes(controls.network.value))
        && (!controls.bounds.value || profile.bound.status === controls.bounds.value || (controls.bounds.value === "open" && isOpen(profile)))
        && (!controls.difficulty.value || String(profile.difficulty?.score ?? "unrated") === controls.difficulty.value)
        && (!person || profile.people.includes(person))
        && (status === "all" || profile.assignmentStatus === status);
    });
    document.querySelector("#topics-body").innerHTML = visible.map(profileRow).join("");
    document.querySelector("#topic-count").textContent = `Showing ${visible.length} of ${profiles.length} settings`;
    document.querySelector("#topic-empty").hidden = visible.length > 0;
    document.querySelector(".topics-table").hidden = visible.length === 0;
    document.querySelectorAll("[data-status]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.status === status)));
    const query = new URLSearchParams();
    for (const [key, control] of Object.entries(controls)) if (control.value.trim()) query.set(key, control.value.trim());
    if (status === "unassigned") query.delete("person");
    if (status !== "all") query.set("status", status);
    const suffix = query.size ? `?${query.toString()}` : "";
    window.history.replaceState(null, "", `${window.location.pathname}${suffix}${window.location.hash}`);
    createIcons({ icons: { Moon, Search, Sun } });
  }

  function resetFilters() {
    Object.values(controls).forEach((control) => { control.value = ""; });
    status = "all";
    filterProfiles();
  }
  controls.q.addEventListener("input", filterProfiles);
  [controls.geometry, controls.network, controls.bounds, controls.difficulty].forEach((control) => control.addEventListener("change", filterProfiles));
  controls.person.addEventListener("change", () => {
    if (controls.person.value === "unassigned") status = "unassigned";
    else if (status === "unassigned" || status === "unavailable") status = "all";
    filterProfiles();
  });
  document.querySelector(".topics-toolbar").addEventListener("submit", (event) => event.preventDefault());
  document.querySelectorAll("[data-status]").forEach((button) => button.addEventListener("click", () => {
    status = button.dataset.status;
    filterProfiles();
  }));
  document.querySelector("#topic-reset").addEventListener("click", resetFilters);
  document.querySelector("#topic-empty-reset").addEventListener("click", resetFilters);

  const themeToggle = document.querySelector("#theme-toggle");
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#161817" : "#f7f8f5";
    themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }
  applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  themeToggle.addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    try { localStorage.setItem("optbound-theme", theme); } catch {}
  });
  filterProfiles();
  if (/^#setting-\d+$/.test(window.location.hash)) {
    requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "center" }));
  }
}
