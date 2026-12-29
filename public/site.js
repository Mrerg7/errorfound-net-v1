(function () {
  var root = document.documentElement;

  function track(event, props) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: event }, props || {}));
  }

  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = !root.classList.contains("light");
      root.classList.toggle("light", next);
      root.style.colorScheme = next ? "light" : "dark";
      try {
        localStorage.setItem("ef-theme", next ? "light" : "dark");
      } catch (e) {}
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", next ? "#f3f0ea" : "#07080b");
      track("theme_toggle", { light: next });
    });
  }

  var navToggle = document.getElementById("nav-toggle");
  var mobileNav = document.getElementById("mobile-nav");
  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("hidden") === false;
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  var filterForm = document.getElementById("filters");
  if (filterForm) {
    var q = document.getElementById("q");
    var category = document.getElementById("category");
    var tld = document.getElementById("tld");
    var len = document.getElementById("len");
    var count = document.getElementById("result-count");
    var empty = document.getElementById("empty");
    var cards = Array.prototype.slice.call(document.querySelectorAll(".domain-card"));

    function readUrl() {
      var params = new URLSearchParams(location.search);
      q.value = params.get("q") || "";
      category.value = params.get("category") || "";
      tld.value = params.get("tld") || "";
      len.value = params.get("len") || "";
    }

    function apply() {
      var query = q.value.trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var ok = true;
        if (category.value && card.dataset.category !== category.value) ok = false;
        if (tld.value && card.dataset.tld !== tld.value) ok = false;
        if (len.value && card.dataset.len !== len.value) ok = false;
        if (query && (card.dataset.text || "").indexOf(query) === -1) ok = false;
        card.hidden = !ok;
        if (ok) shown += 1;
      });
      if (count) {
        count.textContent =
          shown +
          (shown === 1 ? " name" : " names") +
          (query ? " matching “" + q.value.trim() + "”" : "");
      }
      if (empty) empty.classList.toggle("hidden", shown !== 0);
    }

    function writeUrl() {
      var params = new URLSearchParams();
      if (q.value.trim()) params.set("q", q.value.trim());
      if (category.value) params.set("category", category.value);
      if (tld.value) params.set("tld", tld.value);
      if (len.value) params.set("len", len.value);
      var next = params.toString();
      history.replaceState(null, "", next ? "?" + next : location.pathname);
    }

    readUrl();
    apply();
    var searchBtn = document.getElementById("search-filters");
    if (searchBtn) {
      searchBtn.addEventListener("click", function () {
        writeUrl();
        apply();
        track("search", { q: q.value });
      });
    }
    q.addEventListener("input", function () {
      writeUrl();
      apply();
    });
    q.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        writeUrl();
        apply();
        track("search", { q: q.value });
      }
    });
    [category, tld, len].forEach(function (el) {
      el.addEventListener("change", function () {
        writeUrl();
        apply();
      });
    });
    document.getElementById("clear-filters").addEventListener("click", function () {
      q.value = "";
      category.value = "";
      tld.value = "";
      len.value = "";
      writeUrl();
      apply();
    });
  }

  function saved() {
    try {
      var raw = JSON.parse(localStorage.getItem("ef-saved") || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll(".js-save"), function (btn) {
    var name = btn.getAttribute("data-save");
    function paint() {
      var on = saved().indexOf(name) !== -1;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.textContent = on ? "Saved" : "Save";
    }
    paint();
    btn.addEventListener("click", function () {
      var list = saved();
      var next = list.indexOf(name) === -1 ? list.concat(name) : list.filter(function (n) { return n !== name; });
      try {
        localStorage.setItem("ef-saved", JSON.stringify(next));
      } catch (e) {}
      paint();
      track("save_domain", { domain: name });
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-views]"), function (el) {
    var name = el.getAttribute("data-views");
    var base = Number(el.getAttribute("data-base") || 12);
    var key = "ef-views-" + name;
    var count = base;
    try {
      var stored = Number(localStorage.getItem(key) || base);
      count = Number.isFinite(stored) ? stored + 1 : base;
      localStorage.setItem(key, String(count));
    } catch (e) {}
    el.textContent = "Opened " + count + " times in this browser.";
  });

  var offerCard = document.querySelector("[data-offer-card]");
  if (offerCard && !offerCard.getAttribute("data-domain")) {
    var wanted = new URLSearchParams(location.search).get("domain");
    if (wanted && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(wanted)) {
      var link = offerCard.querySelector("[data-offer-link]");
      var label = offerCard.querySelector("[data-offer-name]");
      if (link) {
        link.href =
          "mailto:sales@desertrich.com?subject=" +
          encodeURIComponent("Offer: " + wanted) +
          "&body=" +
          encodeURIComponent("Hello,\n\nI would like to make an offer on " + wanted + ".\n\nOffer amount (USD):\nIntended use:\nTimeline:\n\nThank you.");
      }
      if (label) label.textContent = wanted + " · serious offers considered";
    }
  }
})();
