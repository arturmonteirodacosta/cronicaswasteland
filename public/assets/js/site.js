(() => {
  "use strict";

  const root = document.documentElement;
  const base = root.dataset.base || "";
  const body = document.body;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  function escapeHtml(value = "") {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function normalize(value = "") {
    return String(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function escapeRegExp(value = "") {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlight(text, query) {
    const terms = [...new Set(String(query).trim().split(/\s+/).filter((term) => term.length >= 2))];
    if (!terms.length) return escapeHtml(text);
    try {
      const re = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
      return String(text)
        .split(re)
        .map((part, index) => (index % 2 === 1 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
        .join("");
    } catch {
      return escapeHtml(text);
    }
  }

  // -------------------------------------------------------------------------
  // Tema do terminal (verde / âmbar)
  // -------------------------------------------------------------------------

  const themeToggle = $("#theme-toggle");

  function syncThemeButton() {
    if (!themeToggle) return;
    const amber = root.dataset.theme === "amber";
    themeToggle.setAttribute("aria-pressed", String(amber));
    themeToggle.setAttribute("aria-label", amber ? "Usar luz verde do terminal" : "Usar luz âmbar do terminal");
    themeToggle.setAttribute("title", amber ? "Luz âmbar ativa — clique para voltar ao verde" : "Luz verde ativa — clique para usar âmbar");
  }

  syncThemeButton();

  themeToggle?.addEventListener("click", () => {
    const next = root.dataset.theme === "amber" ? "green" : "amber";
    root.dataset.theme = next;
    try {
      localStorage.setItem("cw-theme", next);
    } catch {
      // O navegador pode bloquear localStorage; a troca visual ainda funciona nesta visita.
    }
    syncThemeButton();
  });

  // -------------------------------------------------------------------------
  // Menu móvel
  // -------------------------------------------------------------------------

  const menuToggle = $("#menu-toggle");
  const mobileMenu = $("#mobile-menu");
  let menuOpen = false;

  function setMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    menuOpen = open;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    mobileMenu.hidden = !open;
    body.classList.toggle("menu-open", open);
  }

  menuToggle?.addEventListener("click", () => setMenu(!menuOpen));

  mobileMenu?.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("click", (event) => {
    if (!menuOpen) return;
    if (menuToggle?.contains(event.target) || mobileMenu?.contains(event.target)) return;
    setMenu(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024 && menuOpen) setMenu(false);
  });

  // -------------------------------------------------------------------------
  // Busca global
  // -------------------------------------------------------------------------

  const searchDialog = $("#search-dialog");
  const searchInput = $("#search-input");
  const searchResults = $("#search-results");
  const searchOpenButton = $("#search-open");
  const searchCloseButton = $("#search-close");
  let searchIndex = null;
  let searchIndexPromise = null;
  let searchItems = [];
  let searchSelected = -1;
  let searchDebounce = null;

  const quickLinks = [
    { label: "Início", href: `${base}/` },
    { label: "Crônicas", href: `${base}/cronicas/` },
    { label: "Equipe", href: `${base}/personagens/` },
    { label: "Mundo", href: `${base}/mundo/` },
    { label: "Sistema", href: `${base}/sistema/` },
    { label: "Arquivo", href: `${base}/arquivo/` },
  ];

  function quickLinksMarkup() {
    return `<div class="search-empty">
      <strong>Digite para procurar no arquivo</strong>
      Nomes, lugares, documentos, regras. A busca ignora acentos e não diferencia maiúsculas.
      <div class="quick-links">
        ${quickLinks
          .map(
            (link) =>
              `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)} <span aria-hidden="true">↗</span></a>`,
          )
          .join("")}
      </div>
    </div>`;
  }

  function pushModalState() {
    if (searchDialog?.open || $("#lightbox")?.open) body.classList.add("modal-open");
  }

  function clearModalState() {
    if (searchDialog?.open || $("#lightbox")?.open) return;
    body.classList.remove("modal-open");
  }

  function openSearch(prefill = "") {
    if (!searchDialog) return;
    if (searchDialog.open) return;
    if (searchInput && prefill) searchInput.value = prefill;
    setMenu(false);
    searchDialog.showModal();
    body.classList.add("modal-open");
    searchOpenButton?.setAttribute("aria-expanded", "true");
    searchInput?.focus();
    if (searchInput?.value.trim()) {
      runSearch(searchInput.value);
    } else if (searchResults) {
      searchResults.innerHTML = quickLinksMarkup();
    }
    loadSearchIndex();
  }

  function closeSearch() {
    if (!searchDialog?.open) return;
    searchDialog.close();
    searchOpenButton?.setAttribute("aria-expanded", "false");
    clearModalState();
  }

  function loadSearchIndex() {
    if (searchIndex) {
      if (searchInput?.value.trim()) runSearch(searchInput.value);
      return Promise.resolve(searchIndex);
    }
    if (searchIndexPromise) return searchIndexPromise;

    searchIndexPromise = fetch(`${base}/search-index.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        searchIndex = Array.isArray(data) ? data : [];
        return searchIndex;
      })
      .catch(() => {
        searchIndex = [];
        return searchIndex;
      });

    return searchIndexPromise;
  }

  function scoreItem(item, tokens, normalizedQuery) {
    const title = normalize(item.title);
    const subtitle = normalize(item.subtitle);
    const summary = normalize(item.summary);
    const tagText = normalize((item.tags || []).join(" "));
    const text = normalize(item.text || "");
    const haystack = `${title} ${subtitle} ${summary} ${tagText} ${text}`;

    if (!tokens.every((token) => haystack.includes(token))) return -1;

    let score = 0;
    for (const token of tokens) {
      if (title.includes(token)) score += 14;
      if (subtitle.includes(token)) score += 5;
      if (summary.includes(token)) score += 4;
      if (tagText.includes(token)) score += 7;
      if (text.includes(token)) score += 1;
      if (token.length >= 4 && text.includes(token)) score += 1;
    }
    if (normalizedQuery.length >= 3) {
      if (title.includes(normalizedQuery)) score += 20;
      if (summary.includes(normalizedQuery)) score += 6;
    }
    return score;
  }

  function runSearch(rawQuery) {
    const query = String(rawQuery || "").trim();
    const tokens = normalize(query).split(/\s+/).filter(Boolean);

    if (!searchResults) return;
    if (!query) {
      searchItems = [];
      searchSelected = -1;
      searchResults.innerHTML = quickLinksMarkup();
      return;
    }

    if (!searchIndex) {
      searchResults.innerHTML = `<div class="search-empty"><strong>Carregando índice</strong>Consultando o terminal...</div>`;
      loadSearchIndex().then(() => runSearch(query));
      return;
    }

    const normalizedQuery = normalize(query);
    const ranked = searchIndex
      .map((item) => ({ item, score: scoreItem(item, tokens, normalizedQuery) }))
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title, "pt-BR"))
      .slice(0, 18);

    searchItems = ranked.map((entry) => entry.item);
    searchSelected = searchItems.length ? 0 : -1;

    if (!searchItems.length) {
      searchResults.innerHTML = `<div class="search-empty">
        <strong>Nenhum registro encontrado</strong>
        Não achamos nada para “${escapeHtml(query)}”. Tente um nome, uma cidade ou uma palavra mais curta.
      </div>`;
      return;
    }

    searchResults.innerHTML = searchItems
      .map((item, index) => {
        const snippet = item.summary || String(item.text || "").slice(0, 150);
        return `<a class="search-result ${index === 0 ? "is-selected" : ""}" href="${escapeHtml(item.url)}" data-search-result data-index="${index}">
          <span class="search-result__top">
            <span class="search-result__type" data-kind="${escapeHtml(item.kind || "registro")}">${escapeHtml(item.kindLabel || "Registro")}</span>
            <span class="search-result__group">${escapeHtml(item.group || "")}</span>
          </span>
          <span class="search-result__title">${highlight(item.title, query)}</span>
          <span class="search-result__snippet">${highlight(snippet, query)}</span>
        </a>`;
      })
      .join("");

    updateSearchSelection();
  }

  function updateSearchSelection() {
    if (!searchResults) return;
    $$("[data-search-result]", searchResults).forEach((node, index) => {
      const selected = index === searchSelected;
      node.classList.toggle("is-selected", selected);
      if (selected && node.scrollIntoView) {
        node.scrollIntoView({ block: "nearest" });
      }
    });
  }

  searchOpenButton?.addEventListener("click", () => openSearch());
  searchCloseButton?.addEventListener("click", closeSearch);

  $$("[data-open-search], [data-search-open-mobile]").forEach((button) => {
    button.addEventListener("click", () => openSearch());
  });

  searchDialog?.addEventListener("click", (event) => {
    if (event.target === searchDialog) closeSearch();
  });

  searchDialog?.addEventListener("close", () => {
    searchOpenButton?.setAttribute("aria-expanded", "false");
    clearModalState();
  });

  searchInput?.addEventListener("input", () => {
    window.clearTimeout(searchDebounce);
    const value = searchInput.value;
    searchDebounce = window.setTimeout(() => runSearch(value), 85);
  });

  searchInput?.addEventListener("keydown", (event) => {
    if (!searchItems.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      searchSelected = Math.min(searchSelected + 1, searchItems.length - 1);
      updateSearchSelection();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      searchSelected = Math.max(searchSelected - 1, 0);
      updateSearchSelection();
    } else if (event.key === "Enter") {
      if (searchSelected >= 0 && searchItems[searchSelected]) {
        event.preventDefault();
        window.location.href = searchItems[searchSelected].url;
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const isTyping =
      target instanceof HTMLElement &&
      (target.matches("input, textarea, select") || target.isContentEditable);

    if (event.key === "Escape" && menuOpen) {
      setMenu(false);
      return;
    }

    if (searchDialog?.open) return;

    if (event.key === "/" && !isTyping && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      openSearch();
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openSearch();
    }
  });

  // -------------------------------------------------------------------------
  // Filtro de dossiês
  // -------------------------------------------------------------------------

  const filterButtons = $$("[data-filter]");
  const worldCards = $$("[data-world-card]");
  const worldCount = $("#world-count");
  const worldEmpty = $("#world-empty");

  if (filterButtons.length && worldCards.length) {
    let currentFilter = "all";
    const validFilters = new Set(filterButtons.map((button) => button.dataset.filter));

    function applyFilter(filter, updateUrl = true) {
      if (!validFilters.has(filter)) filter = "all";
      currentFilter = filter;
      let shown = 0;

      filterButtons.forEach((button) => {
        const active = button.dataset.filter === filter;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });

      worldCards.forEach((card) => {
        const visible = filter === "all" || card.dataset.tipo === filter;
        card.classList.toggle("world-card-hidden", !visible);
        if (visible) shown += 1;
      });

      if (worldCount) {
        worldCount.textContent = `${shown} ${shown === 1 ? "registro" : "registros"}`;
      }
      if (worldEmpty) worldEmpty.hidden = shown !== 0;

      if (updateUrl) {
        const url = new URL(window.location.href);
        if (filter === "all") url.searchParams.delete("tipo");
        else url.searchParams.set("tipo", filter);
        window.history.replaceState({}, "", url);
      }
    }

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => applyFilter(button.dataset.filter || "all"));
    });

    const initialFilter = new URLSearchParams(window.location.search).get("tipo") || "all";
    applyFilter(initialFilter, false);
  }

  // -------------------------------------------------------------------------
  // Lightbox
  // -------------------------------------------------------------------------

  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightbox-image");
  const lightboxCaption = $("#lightbox-caption");
  const lightboxClose = $("[data-lightbox-close]");

  function closeLightbox() {
    if (!lightbox?.open) return;
    lightbox.close();
    clearModalState();
  }

  $$("[data-lightbox-src]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!lightbox || !lightboxImage) return;
      lightboxImage.src = button.dataset.lightboxSrc || "";
      lightboxImage.alt = button.dataset.lightboxCaption || "Imagem ampliada";
      if (lightboxCaption) {
        lightboxCaption.textContent = button.dataset.lightboxCaption || "";
      }
      lightbox.showModal();
      body.classList.add("modal-open");
    });
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  lightbox?.addEventListener("close", clearModalState);

  // -------------------------------------------------------------------------
  // Progresso de leitura e sumário ativo
  // -------------------------------------------------------------------------

  const chapter = $("[data-chapter]");
  const progressBar = $(".reading-progress__bar");

  if (chapter && progressBar) {
    let progressTicking = false;
    let start = 0;
    let distance = 1;

    const measure = () => {
      start = window.scrollY + chapter.getBoundingClientRect().top;
      distance = Math.max(1, chapter.offsetHeight - window.innerHeight);
    };

    const updateProgress = () => {
      progressTicking = false;
      const progress = Math.max(0, Math.min(1, (window.scrollY - start) / distance));
      progressBar.style.width = `${(progress * 100).toFixed(2)}%`;
    };

    const requestProgress = () => {
      if (progressTicking) return;
      progressTicking = true;
      window.requestAnimationFrame(updateProgress);
    };

    measure();
    updateProgress();
    window.addEventListener("scroll", requestProgress, { passive: true });
    window.addEventListener("resize", () => {
      measure();
      requestProgress();
    });
    window.addEventListener("load", () => {
      measure();
      requestProgress();
    });
  }

  const tocLinks = $$(".toc a[href^='#']");
  const headings = $$(".chapter-article h2[id], .chapter-article h3[id], .rule-article h2[id], .rule-article h3[id]");

  if (tocLinks.length && headings.length && "IntersectionObserver" in window) {
    const byId = new Map();
    tocLinks.forEach((link) => {
      const id = decodeURIComponent(link.getAttribute("href")?.slice(1) || "");
      if (!byId.has(id)) byId.set(id, []);
      byId.get(id).push(link);
    });

    const setActive = (id) => {
      tocLinks.forEach((link) => link.classList.remove("is-active"));
      (byId.get(id) || []).forEach((link) => link.classList.add("is-active"));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-18% 0px -72% 0px", threshold: 0 },
    );

    headings.forEach((heading) => observer.observe(heading));
  }

  // -------------------------------------------------------------------------
  // Copiar link
  // -------------------------------------------------------------------------

  $$("[data-copy-link]").forEach((button) => {
    button.addEventListener("click", async () => {
      const original = button.textContent;
      try {
        await navigator.clipboard.writeText(window.location.href);
        button.textContent = "Link copiado";
      } catch {
        window.prompt("Copie o link abaixo:", window.location.href);
        return;
      }
      window.setTimeout(() => {
        button.textContent = original;
      }, 2200);
    });
  });
})();
