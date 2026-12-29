(() => {
  const shows = [
    { id: "midnight-run", name: "Midnight Run", description: "Thriller · 8 episodes · 16+", icon: "🌃", style: "" },
    { id: "wild-earth", name: "Wild Earth", description: "Documentary · 5 episodes · All ages", icon: "🌿", style: "p2" },
    { id: "last-signal", name: "The Last Signal", description: "Sci-fi · 10 episodes · 13+", icon: "🚀", style: "p3" }
  ];

  function track(event, parameters = {}) {
    const payload = { event, ...parameters };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);
    console.log("dataLayer event:", payload);
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.style.display = "block";
    window.setTimeout(() => { toast.style.display = "none"; }, 2600);
  }

  function cardMarkup(show) {
    return `<article class="card" data-content-id="${show.id}" data-content-name="${show.name}">
      <div class="poster ${show.style}" aria-hidden="true">${show.icon}</div>
      <div class="card-body"><h3>${show.name}</h3><p>${show.description}</p>
        <div class="actions">
          <button class="playBtn" type="button" data-title="${show.name}">▶ Play trailer</button>
          <a class="button secondary detailsBtn" href="title.html?id=${show.id}" data-title="${show.name}">Details</a>
        </div>
      </div>
    </article>`;
  }

  const featured = document.querySelector("[data-featured-shows]");
  const catalog = document.querySelector("[data-all-shows]");
  if (featured) featured.innerHTML = shows.map(cardMarkup).join("");
  if (catalog) catalog.innerHTML = shows.map(cardMarkup).join("");

  const detail = document.getElementById("titleContent");
  if (detail) {
    const selected = shows.find(show => show.id === new URLSearchParams(location.search).get("id"));
    if (selected) {
      document.title = `StreamFlix — ${selected.name}`;
      detail.innerHTML = `<section class="detail">
        <div class="detail-poster ${selected.style}" aria-hidden="true">${selected.icon}</div>
        <div class="eyebrow">Series details</div><h1>${selected.name}</h1>
        <p>${selected.description}</p>
        <div class="actions"><button class="playBtn" type="button" data-title="${selected.name}">▶ Play trailer</button><a class="button secondary" href="shows.html" data-track-nav>Back to shows</a></div>
      </section>`;
      track("content_details_view", { content_id: selected.id, content_name: selected.name, content_category: "series" });
    } else {
      detail.innerHTML = `<section class="page-heading"><h1>Title not found</h1><p>Choose a title from the catalog.</p><a class="button" href="shows.html" data-track-nav>Browse shows</a></section>`;
      track("content_details_error", { error_code: "TITLE_NOT_FOUND" });
    }
  }

  document.addEventListener("click", event => {
    const target = event.target.closest("a, button");
    if (!target) return;

    if (target.matches("[data-track-nav]")) {
      track("navigation_click", { link_text: target.textContent.trim(), link_destination: target.getAttribute("href") });
    }
    if (target.matches("[data-event]")) {
      const eventName = target.dataset.event;
      const parameters = {};
      for (const [key, value] of Object.entries(target.dataset)) {
        if (key !== "event") parameters[key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)] = key === "planPrice" ? Number(value) : value;
      }
      track(eventName, parameters);
      if (eventName === "trial_cta_click") showToast("Trial flow started (demo).");
      if (eventName === "login_click") showToast("Sign-in is demo-only.");
      if (eventName === "catalog_view_all") showToast("Showing all demo titles.");
      if (eventName === "subscription_plan_select") showToast("Premium selected (no payment taken).");
      if (eventName === "playback_error") showToast("Demo playback error event sent.");
    }
    if (target.matches(".playBtn")) {
      const card = target.closest(".card");
      track("trailer_play", {
        content_id: card?.dataset.contentId || new URLSearchParams(location.search).get("id"),
        content_name: target.dataset.title,
        content_category: "series",
        playback_type: "trailer"
      });
      showToast("Trailer started (simulated).");
    }
  });

  const searchForm = document.getElementById("searchForm");
  if (searchForm) {
    searchForm.addEventListener("submit", event => {
      event.preventDefault();
      const term = document.getElementById("searchTerm").value.trim();
      if (!term) return;
      track("site_search", { search_term: term, search_location: "practice_area" });
      showToast("Search event sent to dataLayer.");
    });
  }

  const shareButton = document.getElementById("shareBtn");
  if (shareButton) {
    shareButton.addEventListener("click", async () => {
      track("share_click", { share_method: "copy_link", content_type: "website" });
      try {
        await navigator.clipboard.writeText(location.href);
        showToast("Page link copied.");
      } catch {
        showToast("Share event tracked. Clipboard permission unavailable.");
      }
    });
  }
})();
