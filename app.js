// ==========================================================================
// VIT.EXE — Interactive 3D Meme Deck, Vault, Studio, Calculator & GSAP Motion
// ==========================================================================

(function () {
  const cfg = window.COMMUNITY_CONFIG || {
    pageHandle: "@vitvellore.exe",
    instagramUrl: "#",
    whatsappChannelUrl: "#",
    telegramUrl: "#",
    siteUrl: window.location.href
  };

  const STORAGE_LIKES = "vit_memes_liked_ids_v1";
  const STORAGE_CUSTOM = "vit_memes_custom_v1";
  const STORAGE_THEME = "vit_theme_v1";

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let likedIds = loadJson(STORAGE_LIKES, []);
  let customMemes = loadJson(STORAGE_CUSTOM, []);
  let allMemes = [...customMemes, ...(window.VIT_MEMES || [])];

  let activeCategory = "All";
  let searchQuery = "";
  let sortMode = "trending";
  let featuredIndex = 0;
  let activePreviewMemeId = null;

  let studioUploadedImg = null;
  let submitUploadedDataUrl = null;
  let vaultScrollTriggers = [];

  const memeGrid = document.getElementById("meme-grid");
  const featuredCard = document.getElementById("featured-3d-card");
  const featuredFront = document.getElementById("featured-front");
  const featuredBack = document.getElementById("featured-back");
  const featuredCounter = document.getElementById("featured-counter");
  const toastEl = document.getElementById("toast");

  initThemeToggle();
  initCursorAndSpotlight();
  initMagneticButtons();
  initNavigation();
  initCommunityLinks();
  initHeroFeaturedCard();
  initFiltersAndSearch();
  initPreviewModal();
  initStudio();
  initBunkCalculator();
  initSubmitModal();
  renderFeed();
  updateStats();
  initScrollAnimations();

  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function formatNumber(n) {
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    return String(n);
  }

  function getLikeCount(meme) {
    const isLiked = likedIds.includes(meme.id);
    return (meme.likes || 0) + (isLiked ? 1 : 0);
  }

  function getCategoryTagClass(category) {
    switch (category) {
      case "FFCS":
        return "tag-ffcs";
      case "VTOP":
        return "tag-vtop";
      case "SJT & Campus":
        return "tag-campus";
      case "Hostel & Mess":
        return "tag-hostel";
      case "Exams & Grading":
        return "tag-exams";
      case "Riviera & Culture":
        return "tag-riviera";
      default:
        return "tag-vtop";
    }
  }

  function withButtonLoading(btn, task) {
    if (!btn) return Promise.resolve(task());
    btn.classList.add("is-loading");
    btn.setAttribute("aria-busy", "true");
    return Promise.resolve(task()).finally(() => {
      setTimeout(() => {
        btn.classList.remove("is-loading");
        btn.removeAttribute("aria-busy");
      }, 260);
    });
  }

  // --------------------------------------------------------------------------
  // Theme Toggle (Flagship Dark Charcoal Default + Optional Light Mode)
  // --------------------------------------------------------------------------
  function initThemeToggle() {
    const btn = document.getElementById("theme-toggle-btn");
    const saved = localStorage.getItem(STORAGE_THEME) || "dark";
    applyTheme(saved);

    btn?.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      localStorage.setItem(STORAGE_THEME, next);
    });

    function applyTheme(theme) {
      if (theme === "light") {
        document.documentElement.setAttribute("data-theme", "light");
        if (btn) btn.innerHTML = '<span aria-hidden="true">🌙</span> Dark';
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
        if (btn) btn.innerHTML = '<span aria-hidden="true">☀️</span> Light';
      }
    }
  }

  // --------------------------------------------------------------------------
  // Desktop Custom Cursor & Atmospheric Spotlight
  // --------------------------------------------------------------------------
  function initCursorAndSpotlight() {
    const spotlight = document.getElementById("ambient-spotlight");
    const ring = document.getElementById("cursor-ring");
    const dot = document.getElementById("cursor-dot");
    const finePointer =
      window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let targetX = window.innerWidth * 0.68;
    let targetY = window.innerHeight * 0.28;
    let ringX = targetX;
    let ringY = targetY;
    let rafActive = false;

    const updatePositions = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;

      if (spotlight) {
        spotlight.style.setProperty("--spot-x", `${targetX}px`);
        spotlight.style.setProperty("--spot-y", `${targetY}px`);
      }

      if (finePointer && !prefersReducedMotion && ring && dot) {
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }

      if (Math.abs(targetX - ringX) > 0.3 || Math.abs(targetY - ringY) > 0.3) {
        requestAnimationFrame(updatePositions);
      } else {
        rafActive = false;
      }
    };

    window.addEventListener(
      "pointermove",
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!rafActive) {
          rafActive = true;
          requestAnimationFrame(updatePositions);
        }
      },
      { passive: true }
    );

    if (finePointer && !prefersReducedMotion && ring) {
      const hoverSelector = "a, button, .meme-card, .featured-3d-card, .filter-pill, .swatch-btn";
      document.addEventListener(
        "pointerover",
        (e) => {
          if (e.target.closest(hoverSelector)) ring.classList.add("is-hovering");
        },
        { passive: true }
      );
      document.addEventListener(
        "pointerout",
        (e) => {
          if (e.target.closest(hoverSelector)) ring.classList.remove("is-hovering");
        },
        { passive: true }
      );
      document.addEventListener("pointerdown", () => ring.classList.add("is-pressed"), { passive: true });
      document.addEventListener("pointerup", () => ring.classList.remove("is-pressed"), { passive: true });
    }
  }

  // --------------------------------------------------------------------------
  // Magnetic CTA Microinteractions
  // --------------------------------------------------------------------------
  function initMagneticButtons() {
    if (prefersReducedMotion) return;
    const finePointer =
      window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    document.querySelectorAll(".magnetic").forEach((el) => {
      const strength = parseFloat(el.dataset.magnetic || "0.22");
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  // --------------------------------------------------------------------------
  // Navigation Progress, Active Section Indicator & Mobile Drawer
  // --------------------------------------------------------------------------
  function initNavigation() {
    const progressEl = document.getElementById("nav-progress");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const drawer = document.getElementById("mobile-drawer");
    const openMenuBtn = document.getElementById("mobile-menu-btn");
    const closeMenuBtn = document.getElementById("close-mobile-menu-btn");
    const mobileSubmitBtn = document.getElementById("mobile-submit-btn");

    const updateProgress = () => {
      if (!progressEl) return;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
      progressEl.style.width = `${pct.toFixed(2)}%`;
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    if ("IntersectionObserver" in window && navLinks.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              navLinks.forEach((link) => {
                link.classList.toggle("active", link.dataset.section === id);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -50% 0px" }
      );
      ["featured-deck", "reach", "memes", "studio", "bunk-calc"].forEach((id) => {
        const target = document.getElementById(id);
        if (target) observer.observe(target);
      });
    }

    const setDrawer = (open) => {
      if (!drawer) return;
      drawer.classList.toggle("open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      openMenuBtn?.setAttribute("aria-expanded", open ? "true" : "false");
    };

    openMenuBtn?.addEventListener("click", () => setDrawer(true));
    closeMenuBtn?.addEventListener("click", () => setDrawer(false));
    drawer?.addEventListener("click", (e) => {
      if (e.target === drawer || e.target.closest(".mobile-nav-link")) {
        setDrawer(false);
      }
    });
    mobileSubmitBtn?.addEventListener("click", () => {
      setDrawer(false);
      document.getElementById("open-submit-btn")?.click();
    });
  }

  // --------------------------------------------------------------------------
  // Community Reach Links & Share Actions
  // --------------------------------------------------------------------------
  function initCommunityLinks() {
    const handleText = document.getElementById("config-handle-text");
    const footerHandle = document.getElementById("footer-handle");
    if (handleText) handleText.textContent = cfg.pageHandle;
    if (footerHandle) footerHandle.textContent = cfg.pageHandle;

    const igLink = document.getElementById("reach-ig-link");
    const waLink = document.getElementById("reach-wa-link");
    const tgLink = document.getElementById("reach-tg-link");

    if (igLink) igLink.href = cfg.instagramUrl;
    if (waLink) waLink.href = cfg.whatsappChannelUrl;
    if (tgLink) tgLink.href = cfg.telegramUrl;

    document.getElementById("copy-link-btn")?.addEventListener("click", copySiteLink);

    document.getElementById("hero-share-site-btn")?.addEventListener("click", () => {
      const shareText = `Bro check out this 3D VIT Vellore meme website 😭🔥 ${window.location.href}`;
      if (navigator.share) {
        navigator
          .share({
            title: "VIT.EXE — VIT Vellore Memes",
            text: "Every FFCS, VTOP, and SJT struggle in 3D:",
            url: window.location.href
          })
          .catch(() => copySiteLink());
      } else {
        window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noopener");
      }
    });
  }

  function copySiteLink() {
    const url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        () => showToast("Link copied! Drop it in your VIT WhatsApp group."),
        () => showToast("Copy failed — copy URL from your browser bar.")
      );
    } else {
      showToast("Copy URL from your browser bar to share!");
    }
  }

  // --------------------------------------------------------------------------
  // 3D Hero Stacked & Flippable Featured Deck
  // --------------------------------------------------------------------------
  function initHeroFeaturedCard() {
    if (!featuredCard) return;

    renderFeaturedCard();

    featuredCard.addEventListener("pointermove", (e) => {
      if (prefersReducedMotion || featuredCard.classList.contains("is-flipped")) return;
      const rect = featuredCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotY = (x - 0.5) * 20;
      const rotX = (0.5 - y) * 18;
      featuredCard.classList.add("is-tilting");
      featuredCard.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
      featuredCard.style.setProperty("--mx", `${x * 100}%`);
      featuredCard.style.setProperty("--my", `${y * 100}%`);
    });

    featuredCard.addEventListener("pointerleave", () => {
      featuredCard.classList.remove("is-tilting");
      if (!featuredCard.classList.contains("is-flipped")) {
        featuredCard.style.transform = "";
      }
    });

    featuredCard.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      featuredCard.classList.remove("is-tilting");
      featuredCard.style.transform = "";
      featuredCard.classList.toggle("is-flipped");
    });

    featuredCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        featuredCard.classList.toggle("is-flipped");
      } else if (e.key === "ArrowLeft") {
        stepFeatured(-1);
      } else if (e.key === "ArrowRight") {
        stepFeatured(1);
      }
    });

    // Mobile Touch Swipe Support
    let swipeStartX = 0;
    let swipeStartY = 0;
    featuredCard.addEventListener(
      "pointerdown",
      (e) => {
        swipeStartX = e.clientX;
        swipeStartY = e.clientY;
      },
      { passive: true }
    );
    featuredCard.addEventListener(
      "pointerup",
      (e) => {
        const dx = e.clientX - swipeStartX;
        const dy = e.clientY - swipeStartY;
        if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          stepFeatured(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    document.getElementById("prev-featured-btn")?.addEventListener("click", () => stepFeatured(-1));
    document.getElementById("next-featured-btn")?.addEventListener("click", () => stepFeatured(1));
  }

  function stepFeatured(delta) {
    if (!featuredCard || !allMemes.length) return;
    featuredIndex = (featuredIndex + delta + allMemes.length) % allMemes.length;
    featuredCard.classList.remove("is-flipped", "slide-next", "slide-prev", "is-tilting");
    featuredCard.style.transform = "";
    void featuredCard.offsetWidth;
    if (!prefersReducedMotion) {
      featuredCard.classList.add(delta >= 0 ? "slide-next" : "slide-prev");
    }
    renderFeaturedCard();
  }

  function renderFeaturedCard() {
    const meme = allMemes[featuredIndex];
    if (!meme || !featuredFront || !featuredBack) return;

    const tagClass = getCategoryTagClass(meme.category);

    featuredFront.innerHTML = `
      <div class="meme-meta-top">
        <span class="meme-tag ${tagClass}">${escapeHtml(meme.category)}</span>
        <span class="meme-handle">${escapeHtml(meme.author)}</span>
      </div>
      <div class="meme-visual" style="background:${escapeHtml(meme.gradient)};">
        ${meme.imageDataUrl ? `<img class="uploaded-meme-img" src="${meme.imageDataUrl}" alt="${escapeHtml(meme.title)}" loading="lazy" decoding="async" />` : ""}
        <div class="meme-caption-top">${escapeHtml(meme.topText)}</div>
        <div class="meme-art-center">
          ${meme.imageDataUrl ? "" : `<div class="meme-emoji-stage">${escapeHtml(meme.emoji || "🔥")}</div>`}
          ${meme.snippet ? `<div class="meme-ui-snippet">${escapeHtml(meme.snippet)}</div>` : ""}
        </div>
        <div class="meme-caption-bottom">${escapeHtml(meme.bottomText)}</div>
        <span class="meme-watermark">${escapeHtml(cfg.pageHandle)}</span>
      </div>
      <div class="meme-actions">
        <span style="font-family:var(--font-mono); font-size:0.74rem; font-weight:700; color:var(--lime);">
          🔥 ${formatNumber(getLikeCount(meme))} VITians relate
        </span>
        <button class="action-btn" id="featured-download-btn" type="button">⬇ PNG</button>
      </div>
    `;

    featuredBack.innerHTML = `
      <div class="meme-meta-top">
        <span class="meme-tag tag-riviera">VIT LORE</span>
        <span class="meme-handle">Click card to flip back</span>
      </div>
      <div style="margin:auto 0;">
        <h3 style="font-family:var(--font-display); font-size:1.45rem; margin:0 0 0.75rem;">
          ${escapeHtml(meme.title)}
        </h3>
        <p style="color:var(--text-muted); font-size:0.96rem; line-height:1.6;">
          ${escapeHtml(meme.lore || "Certified VIT Vellore campus core memory.")}
        </p>
      </div>
      <div class="meme-actions">
        <button class="btn btn-primary btn-sm" id="featured-wa-btn" type="button">Share on WhatsApp</button>
        <button class="btn btn-sm" id="featured-flip-back-btn" type="button">Flip Back</button>
      </div>
    `;

    document.getElementById("featured-download-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      withButtonLoading(e.currentTarget, () => exportMemeToPng(meme));
    });

    document.getElementById("featured-wa-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      shareMemeOnWhatsApp(meme);
    });

    document.getElementById("featured-flip-back-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      featuredCard.classList.remove("is-flipped");
    });

    if (featuredCounter) {
      featuredCounter.textContent = `${featuredIndex + 1} / ${allMemes.length} • Click card to flip 3D`;
    }
  }

  // --------------------------------------------------------------------------
  // Filter, Search, Sort & Meme Vault Grid
  // --------------------------------------------------------------------------
  function initFiltersAndSearch() {
    const filterContainer = document.getElementById("category-filters");
    filterContainer?.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      activeCategory = btn.dataset.category || "All";
      filterContainer.querySelectorAll(".filter-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderFeed();
    });

    document.getElementById("search-memes")?.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderFeed();
    });

    document.getElementById("sort-memes")?.addEventListener("change", (e) => {
      sortMode = e.target.value;
      renderFeed();
    });

    // Single delegated click handler for the vault grid
    memeGrid?.addEventListener("click", (e) => {
      const resetBtn = e.target.closest("#reset-vault-filters-btn");
      if (resetBtn) {
        activeCategory = "All";
        searchQuery = "";
        const searchEl = document.getElementById("search-memes");
        if (searchEl) searchEl.value = "";
        document.querySelectorAll("#category-filters .filter-pill").forEach((b) => {
          b.classList.toggle("active", b.dataset.category === "All");
        });
        renderFeed();
        return;
      }

      const card = e.target.closest(".meme-card");
      if (!card) return;
      const meme = allMemes.find((m) => m.id === card.dataset.id);
      if (!meme) return;

      const btn = e.target.closest("[data-action]");
      if (!btn) {
        openPreviewModal(meme);
        return;
      }

      const action = btn.dataset.action;
      if (action === "like") {
        toggleLike(meme.id);
      } else if (action === "whatsapp") {
        shareMemeOnWhatsApp(meme);
      } else if (action === "download") {
        withButtonLoading(btn, () => exportMemeToPng(meme));
      }
    });
  }

  function getFilteredMemes() {
    let list = allMemes.filter((m) => {
      const matchCat = activeCategory === "All" || m.category === activeCategory;
      if (!matchCat) return false;
      if (!searchQuery) return true;
      const haystack = `${m.title} ${m.topText} ${m.bottomText} ${m.lore} ${m.category} ${m.snippet || ""}`.toLowerCase();
      return haystack.includes(searchQuery);
    });

    if (sortMode === "trending") {
      list = [...list].sort((a, b) => getLikeCount(b) - getLikeCount(a));
    }
    return list;
  }

  function renderFeed() {
    if (!memeGrid) return;
    const list = getFilteredMemes();
    const countBadge = document.getElementById("vault-count");
    if (countBadge) {
      countBadge.textContent = `${list.length} meme${list.length === 1 ? "" : "s"}`;
    }

    if (list.length === 0) {
      memeGrid.innerHTML = `
        <div class="panel-card" style="grid-column: 1 / -1; text-align:center;">
          <h3 style="margin-top:0;">No VIT memes matched "${escapeHtml(searchQuery || activeCategory)}"</h3>
          <p style="color:var(--text-muted);">Try another search term or reset your active filters.</p>
          <button class="btn btn-primary btn-sm" id="reset-vault-filters-btn" type="button">Reset Filters</button>
        </div>
      `;
      return;
    }

    memeGrid.innerHTML = list
      .map((meme) => {
        const liked = likedIds.includes(meme.id);
        const tagClass = getCategoryTagClass(meme.category);
        return `
          <article class="meme-card" data-id="${escapeHtml(meme.id)}">
            <div class="meme-meta-top">
              <span class="meme-tag ${tagClass}">${escapeHtml(meme.category)}</span>
              <span class="meme-handle">${escapeHtml(meme.author)}</span>
            </div>

            <div class="meme-visual" style="background:${escapeHtml(meme.gradient)};">
              ${meme.imageDataUrl ? `<img class="uploaded-meme-img" src="${meme.imageDataUrl}" alt="${escapeHtml(meme.title)}" loading="lazy" decoding="async" />` : ""}
              <div class="meme-caption-top">${escapeHtml(meme.topText)}</div>
              <div class="meme-art-center">
                ${meme.imageDataUrl ? "" : `<div class="meme-emoji-stage">${escapeHtml(meme.emoji || "💀")}</div>`}
                ${meme.snippet ? `<div class="meme-ui-snippet">${escapeHtml(meme.snippet)}</div>` : ""}
              </div>
              <div class="meme-caption-bottom">${escapeHtml(meme.bottomText)}</div>
              <span class="meme-watermark">${escapeHtml(cfg.pageHandle)}</span>
            </div>

            <h3 class="meme-title">${escapeHtml(meme.title)}</h3>
            <p class="meme-lore">${escapeHtml(meme.lore || "")}</p>

            <div class="meme-actions">
              <button class="action-btn ${liked ? "liked" : ""}" data-action="like" type="button">
                ${liked ? "❤️" : "🤍"} <span>${formatNumber(getLikeCount(meme))}</span>
              </button>
              <div style="display:flex; gap:0.4rem;">
                <button class="action-btn" data-action="whatsapp" type="button">WhatsApp</button>
                <button class="action-btn" data-action="download" type="button">⬇ PNG</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    attachCardTilt();
    animateVaultCards();
  }

  function attachCardTilt() {
    if (prefersReducedMotion) return;
    const finePointer =
      window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    memeGrid.querySelectorAll(".meme-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotY = (x - 0.5) * 10;
        const rotX = (0.5 - y) * 10;
        card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-5px)`;
        card.style.setProperty("--gx", `${x * 100}%`);
        card.style.setProperty("--gy", `${y * 100}%`);
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  function animateVaultCards() {
    if (prefersReducedMotion || typeof window.gsap === "undefined") return;
    vaultScrollTriggers.forEach((st) => st.kill());
    vaultScrollTriggers = [];

    const cards = memeGrid?.querySelectorAll(".meme-card");
    if (!cards || !cards.length) return;

    if (typeof window.ScrollTrigger !== "undefined") {
      const tween = window.gsap.fromTo(
        cards,
        { opacity: 0, y: 24, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.48,
          stagger: { each: 0.045, from: "start" },
          ease: "power3.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: memeGrid,
            start: "top 88%",
            once: true
          }
        }
      );
      if (tween.scrollTrigger) vaultScrollTriggers.push(tween.scrollTrigger);
      window.ScrollTrigger.refresh();
    } else {
      window.gsap.fromTo(
        cards,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.04, clearProps: "opacity,transform" }
      );
    }
  }

  function toggleLike(id) {
    if (likedIds.includes(id)) {
      likedIds = likedIds.filter((x) => x !== id);
    } else {
      likedIds.push(id);
      showToast("Relatable vote added!");
    }
    saveJson(STORAGE_LIKES, likedIds);
    renderFeed();
    renderFeaturedCard();
    updateStats();
    if (activePreviewMemeId === id) {
      const m = allMemes.find((x) => x.id === id);
      if (m) renderPreviewModalContent(m);
    }
  }

  function shareMemeOnWhatsApp(meme) {
    const msg = `😭 *${meme.title}* (${meme.category})\n\n"${meme.topText} — ${meme.bottomText}"\n\nMore VIT Vellore memes 👉 ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  }

  function updateStats() {
    const countEl = document.getElementById("stat-meme-count");
    const likesEl = document.getElementById("stat-total-likes");
    if (countEl) countEl.textContent = `${allMemes.length}+`;
    if (likesEl) {
      const total = allMemes.reduce((acc, m) => acc + getLikeCount(m), 0);
      likesEl.textContent = formatNumber(total);
    }
  }

  // --------------------------------------------------------------------------
  // Meme Preview Modal
  // --------------------------------------------------------------------------
  function initPreviewModal() {
    const modal = document.getElementById("preview-modal");
    const closeBtn = document.getElementById("close-preview-btn");

    const close = () => {
      modal?.classList.remove("open");
      activePreviewMemeId = null;
    };

    closeBtn?.addEventListener("click", close);
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal?.classList.contains("open")) close();
    });
  }

  function openPreviewModal(meme) {
    const modal = document.getElementById("preview-modal");
    if (!modal) return;
    activePreviewMemeId = meme.id;
    renderPreviewModalContent(meme);
    modal.classList.add("open");
  }

  function renderPreviewModalContent(meme) {
    const catEl = document.getElementById("preview-modal-cat");
    const titleEl = document.getElementById("preview-modal-title");
    const bodyEl = document.getElementById("preview-modal-body");
    if (!bodyEl) return;

    if (catEl) catEl.textContent = `// ${String(meme.category || "VIT LORE").toUpperCase()} • ${meme.author}`;
    if (titleEl) titleEl.textContent = meme.title;

    const liked = likedIds.includes(meme.id);
    bodyEl.innerHTML = `
      <div class="meme-visual" style="background:${escapeHtml(meme.gradient)}; aspect-ratio: 4/3;">
        ${meme.imageDataUrl ? `<img class="uploaded-meme-img" src="${meme.imageDataUrl}" alt="${escapeHtml(meme.title)}" />` : ""}
        <div class="meme-caption-top">${escapeHtml(meme.topText)}</div>
        <div class="meme-art-center">
          ${meme.imageDataUrl ? "" : `<div class="meme-emoji-stage">${escapeHtml(meme.emoji || "💀")}</div>`}
          ${meme.snippet ? `<div class="meme-ui-snippet">${escapeHtml(meme.snippet)}</div>` : ""}
        </div>
        <div class="meme-caption-bottom">${escapeHtml(meme.bottomText)}</div>
        <span class="meme-watermark">${escapeHtml(cfg.pageHandle)}</span>
      </div>
      <p class="preview-modal-lore">${escapeHtml(meme.lore || "Certified VIT Vellore campus core memory.")}</p>
      <div class="preview-modal-actions">
        <button class="action-btn ${liked ? "liked" : ""}" id="preview-like-btn" type="button">
          ${liked ? "❤️" : "🤍"} <span>${formatNumber(getLikeCount(meme))}</span>
        </button>
        <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
          <button class="btn btn-sm" id="preview-copy-btn" type="button">Copy Caption</button>
          <button class="btn btn-purple btn-sm" id="preview-wa-btn" type="button">WhatsApp</button>
          <button class="btn btn-primary btn-sm" id="preview-download-btn" type="button">⬇ Download PNG</button>
        </div>
      </div>
    `;

    document.getElementById("preview-like-btn")?.addEventListener("click", () => toggleLike(meme.id));
    document.getElementById("preview-wa-btn")?.addEventListener("click", () => shareMemeOnWhatsApp(meme));
    document.getElementById("preview-download-btn")?.addEventListener("click", (e) => {
      withButtonLoading(e.currentTarget, () => exportMemeToPng(meme));
    });
    document.getElementById("preview-copy-btn")?.addEventListener("click", () => {
      const txt = `${meme.topText} — ${meme.bottomText} (${cfg.pageHandle})`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast("Caption copied!"));
      }
    });
  }

  // --------------------------------------------------------------------------
  // Canvas PNG Exporter (Watermarked Cards)
  // --------------------------------------------------------------------------
  function exportMemeToPng(meme) {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 900;
    const ctx = canvas.getContext("2d");

    return renderMemeGraphicToCanvas(ctx, 900, 900, {
      topText: meme.topText,
      bottomText: meme.bottomText,
      emoji: meme.emoji || "🔥",
      snippet: meme.snippet || meme.lore || "",
      category: meme.category,
      palette: pickPaletteFromGradient(meme.gradient),
      imageDataUrl: meme.imageDataUrl || null
    }).then(() => {
      const link = document.createElement("a");
      link.download = `vit-meme-${meme.id || "custom"}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("PNG downloaded! Ready for your story or group chat.");
    });
  }

  function pickPaletteFromGradient(grad) {
    const g = String(grad || "");
    if (g.includes("#b91c1c") || g.includes("#991b1b")) return ["#991b1b", "#ea580c"];
    if (g.includes("#0e7490") || g.includes("#047857")) return ["#047857", "#0d9488"];
    if (g.includes("#b45309") || g.includes("#d97706")) return ["#b45309", "#dc2626"];
    if (g.includes("#ea580c") && g.includes("#e11d48")) return ["#ea580c", "#e11d48"];
    if (g.includes("#0369a1")) return ["#0369a1", "#14b8a6"];
    return ["#1d4ed8", "#0284c7"];
  }

  function renderMemeGraphicToCanvas(ctx, w, h, data) {
    return new Promise((resolve) => {
      const [c1, c2] = data.palette || ["#1d4ed8", "#0284c7"];
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "rgba(255,255,255,0.08)";
      for (let x = 24; x < w; x += 36) {
        for (let y = 24; y < h; y += 36) {
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const drawForeground = () => {
        const topV = ctx.createLinearGradient(0, 0, 0, h * 0.34);
        topV.addColorStop(0, "rgba(7,8,11,0.78)");
        topV.addColorStop(1, "rgba(7,8,11,0)");
        ctx.fillStyle = topV;
        ctx.fillRect(0, 0, w, h * 0.34);

        const botV = ctx.createLinearGradient(0, h * 0.62, 0, h);
        botV.addColorStop(0, "rgba(7,8,11,0)");
        botV.addColorStop(1, "rgba(7,8,11,0.86)");
        ctx.fillStyle = botV;
        ctx.fillRect(0, h * 0.62, w, h * 0.38);

        ctx.fillStyle = "#c8ff2e";
        ctx.font = `700 ${Math.round(w * 0.026)}px "JetBrains Mono", monospace`;
        ctx.textAlign = "left";
        ctx.fillText(`VIT VELLORE • ${String(data.category || "MEME").toUpperCase()}`, w * 0.06, h * 0.07);

        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.font = `800 ${Math.round(w * 0.05)}px "Plus Jakarta Sans", sans-serif`;
        drawWrappedText(ctx, String(data.topText || "").toUpperCase(), w / 2, h * 0.15, w * 0.86, w * 0.06);

        if (!data.hasImage) {
          ctx.font = `${Math.round(w * 0.15)}px sans-serif`;
          ctx.fillText(data.emoji || "💀", w / 2, h * 0.48);

          if (data.snippet) {
            ctx.fillStyle = "rgba(7, 8, 11, 0.76)";
            roundRect(ctx, w * 0.08, h * 0.54, w * 0.84, h * 0.13, 18);
            ctx.fill();
            ctx.strokeStyle = "rgba(200,255,46,0.34)";
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.fillStyle = "#f3f4ee";
            ctx.font = `500 ${Math.round(w * 0.024)}px "JetBrains Mono", monospace`;
            drawWrappedText(ctx, data.snippet, w / 2, h * 0.59, w * 0.76, w * 0.032);
          }
        }

        ctx.fillStyle = "#fef08a";
        ctx.font = `800 ${Math.round(w * 0.048)}px "Plus Jakarta Sans", sans-serif`;
        drawWrappedText(ctx, String(data.bottomText || "").toUpperCase(), w / 2, h * 0.79, w * 0.86, w * 0.058);

        ctx.fillStyle = "rgba(243,244,238,0.88)";
        ctx.font = `600 ${Math.round(w * 0.024)}px "JetBrains Mono", monospace`;
        ctx.fillText(`${cfg.pageHandle}  •  VIT.EXE`, w / 2, h * 0.94);

        resolve();
      };

      if (data.imageObj) {
        drawCoverImage(ctx, data.imageObj, w, h);
        data.hasImage = true;
        drawForeground();
      } else if (data.imageDataUrl) {
        const img = new Image();
        img.onload = () => {
          drawCoverImage(ctx, img, w, h);
          data.hasImage = true;
          drawForeground();
        };
        img.onerror = () => drawForeground();
        img.src = data.imageDataUrl;
      } else {
        drawForeground();
      }
    });
  }

  function drawCoverImage(ctx, img, w, h) {
    const scale = Math.max(w / img.width, h / img.height);
    const nw = img.width * scale;
    const nh = img.height * scale;
    ctx.drawImage(img, (w - nw) / 2, (h - nh) / 2, nw, nh);
  }

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(/\s+/);
    let line = "";
    let currY = y;
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + " ";
      if (ctx.measureText(test).width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), x, currY);
        line = words[i] + " ";
        currY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), x, currY);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // --------------------------------------------------------------------------
  // Meme Studio (Live 3D Preview, Swatches, Dropzone, PNG Download, Add to Feed)
  // --------------------------------------------------------------------------
  function initStudio() {
    const canvas = document.getElementById("studio-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const tplEl = document.getElementById("studio-template");
    const topEl = document.getElementById("studio-top");
    const emojiEl = document.getElementById("studio-emoji");
    const botEl = document.getElementById("studio-bottom");
    const uploadEl = document.getElementById("studio-upload");
    const dropzone = document.getElementById("studio-dropzone");
    const uploadLabel = document.getElementById("studio-upload-label");
    const clearUploadBtn = document.getElementById("studio-clear-upload");
    const swatchBtns = document.querySelectorAll("#studio-swatches .swatch-btn");
    const frame3d = document.getElementById("studio-3d-frame");

    const palettes = {
      vtop: ["#1d4ed8", "#0284c7"],
      redtag: ["#991b1b", "#e11d48"],
      heat: ["#d97706", "#ea580c"],
      safe: ["#047857", "#0d9488"],
      sjt: ["#0369a1", "#14b8a6"]
    };

    const gradients = {
      vtop: "linear-gradient(135deg, #1d4ed8, #0284c7)",
      redtag: "linear-gradient(135deg, #991b1b, #e11d48)",
      heat: "linear-gradient(135deg, #d97706, #ea580c)",
      safe: "linear-gradient(135deg, #047857, #0d9488)",
      sjt: "linear-gradient(135deg, #0369a1, #14b8a6)"
    };

    const pulsePreview = () => {
      if (!frame3d || prefersReducedMotion) return;
      frame3d.classList.add("is-updating");
      clearTimeout(pulsePreview._t);
      pulsePreview._t = setTimeout(() => frame3d.classList.remove("is-updating"), 150);
    };

    const redraw = () => {
      pulsePreview();
      renderMemeGraphicToCanvas(ctx, canvas.width, canvas.height, {
        topText: topEl.value,
        bottomText: botEl.value,
        emoji: emojiEl.value || "🔥",
        category: "VIT STUDIO",
        palette: palettes[tplEl.value] || palettes.vtop,
        imageObj: studioUploadedImg
      });
    };

    // Sync Swatches <-> Select
    swatchBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.themeVal;
        if (!val || !tplEl) return;
        tplEl.value = val;
        swatchBtns.forEach((b) => b.classList.toggle("active", b === btn));
        redraw();
      });
    });

    tplEl?.addEventListener("change", () => {
      swatchBtns.forEach((b) => b.classList.toggle("active", b.dataset.themeVal === tplEl.value));
      redraw();
    });

    [topEl, emojiEl, botEl].forEach((el) => el?.addEventListener("input", redraw));

    // Interactive 3D tilt on Studio Preview Frame
    if (frame3d && !prefersReducedMotion) {
      frame3d.addEventListener("pointermove", (e) => {
        const rect = frame3d.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotY = (x - 0.5) * 14;
        const rotX = (0.5 - y) * 14;
        frame3d.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      });
      frame3d.addEventListener("pointerleave", () => {
        frame3d.style.transform = "";
      });
    }

    const loadUploadedFile = (file) => {
      if (!file) {
        studioUploadedImg = null;
        if (uploadLabel) uploadLabel.textContent = "Drop image here or click to browse";
        if (clearUploadBtn) clearUploadBtn.hidden = true;
        redraw();
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          studioUploadedImg = img;
          if (uploadLabel) uploadLabel.textContent = file.name;
          if (clearUploadBtn) clearUploadBtn.hidden = false;
          redraw();
          showToast("Image loaded into Meme Studio!");
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    };

    uploadEl?.addEventListener("change", (e) => loadUploadedFile(e.target.files?.[0]));

    clearUploadBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (uploadEl) uploadEl.value = "";
      loadUploadedFile(null);
    });

    if (dropzone) {
      ["dragenter", "dragover"].forEach((evt) => {
        dropzone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropzone.classList.add("is-dragover");
        });
      });
      ["dragleave", "drop"].forEach((evt) => {
        dropzone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropzone.classList.remove("is-dragover");
        });
      });
      dropzone.addEventListener("drop", (e) => {
        const file = e.dataTransfer?.files?.[0];
        if (file && file.type.startsWith("image/")) loadUploadedFile(file);
      });
    }

    document.getElementById("download-studio-btn")?.addEventListener("click", (e) => {
      const btn = e.currentTarget;
      withButtonLoading(btn, () => {
        const link = document.createElement("a");
        link.download = `vit-custom-meme-${Date.now()}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
        showToast("Custom VIT meme downloaded!");
      });
    });

    document.getElementById("publish-studio-btn")?.addEventListener("click", () => {
      const newMeme = {
        id: "studio-" + Date.now(),
        category: "VTOP",
        title: topEl.value.slice(0, 40) || "Custom VIT Meme",
        topText: topEl.value || "VIT VELLORE MOMENT",
        bottomText: botEl.value || "CERTIFIED PAIN",
        emoji: emojiEl.value || "💀",
        lore: "Created live in the VIT.EXE Meme Studio.",
        author: "@you",
        likes: 1,
        gradient: gradients[tplEl.value] || gradients.vtop,
        imageDataUrl: studioUploadedImg ? canvas.toDataURL("image/jpeg", 0.85) : null
      };
      customMemes.unshift(newMeme);
      allMemes.unshift(newMeme);
      saveJson(STORAGE_CUSTOM, customMemes);
      activeCategory = "All";
      document.querySelectorAll("#category-filters .filter-pill").forEach((b) => {
        b.classList.toggle("active", b.dataset.category === "All");
      });
      sortMode = "newest";
      const sortEl = document.getElementById("sort-memes");
      if (sortEl) sortEl.value = "newest";
      renderFeed();
      renderFeaturedCard();
      updateStats();
      showToast("Added your meme to the live Vault!");
      document.getElementById("memes")?.scrollIntoView({ behavior: "smooth" });
    });

    redraw();
  }

  // --------------------------------------------------------------------------
  // 75% Attendance Bunk-O-Meter (Circular Gauge + Exact Math + Status PNG Card)
  // --------------------------------------------------------------------------
  function initBunkCalculator() {
    const attEl = document.getElementById("calc-attended");
    const totEl = document.getElementById("calc-total");
    const tgtEl = document.getElementById("calc-target");
    const pctEl = document.getElementById("calc-percent");
    const barEl = document.getElementById("calc-bar");
    const verEl = document.getElementById("calc-verdict");
    const panelEl = document.getElementById("calc-panel");
    const ringEl = document.getElementById("calc-ring-fill");
    const statusPillEl = document.getElementById("calc-status-pill");
    const allowKickerEl = document.getElementById("calc-allowance-kicker");
    const allowNumEl = document.getElementById("calc-allowance-num");
    const allowSubEl = document.getElementById("calc-allowance-sub");
    const targetLabelEl = document.getElementById("calc-target-label");

    if (!attEl || !totEl || !tgtEl) return;

    const CIRCUMFERENCE = 2 * Math.PI * 92; // ~578.05
    let displayedPct = 0;
    let latestState = { pct: 77.4, target: 75, state: "safe", verdict: "", count: 1, attended: 24, total: 31 };

    const compute = () => {
      const attended = Math.max(0, Number(attEl.value) || 0);
      const total = Math.max(1, Number(totEl.value) || 1);
      const target = Math.min(99, Math.max(50, Number(tgtEl.value) || 75));

      const pct = Math.min(100, (attended / total) * 100);
      if (barEl) barEl.style.width = `${Math.min(100, pct)}%`;
      if (targetLabelEl) targetLabelEl.textContent = `Target: ${target}%`;

      if (ringEl) {
        const offset = CIRCUMFERENCE * (1 - Math.min(100, pct) / 100);
        ringEl.style.strokeDasharray = `${CIRCUMFERENCE.toFixed(2)}`;
        ringEl.style.strokeDashoffset = `${offset.toFixed(2)}`;
      }

      if (typeof window.gsap !== "undefined" && !prefersReducedMotion) {
        const counter = { val: displayedPct };
        window.gsap.to(counter, {
          val: pct,
          duration: 0.45,
          ease: "power2.out",
          onUpdate: () => {
            displayedPct = counter.val;
            if (pctEl) pctEl.textContent = `${counter.val.toFixed(1)}%`;
          }
        });
      } else {
        displayedPct = pct;
        if (pctEl) pctEl.textContent = `${pct.toFixed(1)}%`;
      }

      const ratio = target / 100;
      let state = "safe";
      let count = 0;

      if (pct >= target) {
        const canBunk = Math.floor(attended / ratio - total);
        if (canBunk > 0) {
          state = "safe";
          count = canBunk;
          verEl.style.color = "var(--c-green)";
          verEl.textContent = `Safe zone! You can bunk ${canBunk} class${canBunk > 1 ? "es" : ""} and stay >= ${target}%.`;
          if (statusPillEl) statusPillEl.textContent = "SAFE ZONE";
          if (allowKickerEl) allowKickerEl.textContent = "BUNK ALLOWANCE";
          if (allowNumEl) allowNumEl.textContent = `${canBunk}`;
          if (allowSubEl) allowSubEl.textContent = `class${canBunk > 1 ? "es" : ""} you can skip safely`;
        } else {
          state = "edge";
          count = 0;
          verEl.style.color = "var(--c-amber)";
          verEl.textContent = `On the razor edge! Attend the next class to keep >= ${target}%.`;
          if (statusPillEl) statusPillEl.textContent = "RAZOR EDGE";
          if (allowKickerEl) allowKickerEl.textContent = "BUNK ALLOWANCE";
          if (allowNumEl) allowNumEl.textContent = "0";
          if (allowSubEl) allowSubEl.textContent = "cannot skip the next class";
        }
      } else {
        const needAttend = Math.max(1, Math.ceil((ratio * total - attended) / (1 - ratio)));
        state = "danger";
        count = needAttend;
        verEl.style.color = "var(--c-red)";
        verEl.textContent = `Debar alert! Attend ${needAttend} classes straight (or pray for OD).`;
        if (statusPillEl) statusPillEl.textContent = "DEBAR RISK";
        if (allowKickerEl) allowKickerEl.textContent = "CLASSES NEEDED";
        if (allowNumEl) allowNumEl.textContent = `+${needAttend}`;
        if (allowSubEl) allowSubEl.textContent = `consecutive classes to hit ${target}%`;
      }

      if (panelEl) panelEl.dataset.state = state;
      latestState = { pct, target, state, verdict: verEl.textContent, count, attended, total };
    };

    [attEl, totEl, tgtEl].forEach((el) => el.addEventListener("input", compute));
    compute();

    document.getElementById("share-bunk-btn")?.addEventListener("click", () => {
      const msg = `My VIT attendance status right now: ${latestState.pct.toFixed(1)}% — "${latestState.verdict}" 😭 Check yours on ${window.location.href}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    });

    document.getElementById("download-bunk-card-btn")?.addEventListener("click", (e) => {
      withButtonLoading(e.currentTarget, () => exportAttendanceCardPng(latestState));
    });
  }

  function exportAttendanceCardPng(state) {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 900;
    const ctx = canvas.getContext("2d");

    const accent =
      state.state === "safe" ? "#c8ff2e" : state.state === "edge" ? "#fbbf24" : "#ff4d6d";
    const statusLabel =
      state.state === "safe" ? "SAFE ZONE" : state.state === "edge" ? "RAZOR EDGE" : "DEBAR ALERT";

    ctx.fillStyle = "#08090d";
    ctx.fillRect(0, 0, 900, 900);

    const glow = ctx.createRadialGradient(450, 410, 40, 450, 410, 420);
    glow.addColorStop(0, state.state === "danger" ? "rgba(255,77,109,0.22)" : "rgba(200,255,46,0.18)");
    glow.addColorStop(1, "rgba(8,9,13,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 900, 900);

    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 3;
    roundRect(ctx, 48, 48, 804, 804, 36);
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.textAlign = "left";
    ctx.fillText(`VIT.EXE // ${statusLabel}`, 92, 118);

    // Circular progress ring
    const cx = 450;
    const cy = 370;
    const r = 158;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.09)";
    ctx.lineWidth = 24;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * Math.min(100, state.pct)) / 100);
    ctx.strokeStyle = accent;
    ctx.lineCap = "round";
    ctx.lineWidth = 24;
    ctx.stroke();

    ctx.fillStyle = "#f3f4ee";
    ctx.textAlign = "center";
    ctx.font = '800 84px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${state.pct.toFixed(1)}%`, cx, cy + 24);

    ctx.fillStyle = "#989fb0";
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(`${state.attended} / ${state.total} CLASSES • TARGET ${state.target}%`, cx, cy + 72);

    ctx.fillStyle = "#f3f4ee";
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    drawWrappedText(ctx, state.verdict, 450, 645, 720, 44);

    ctx.fillStyle = "rgba(243,244,238,0.75)";
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(`${cfg.pageHandle}  •  VIT.EXE`, 450, 810);

    const link = document.createElement("a");
    link.download = `vit-attendance-${state.pct.toFixed(1)}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast("Attendance status card downloaded!");
  }

  // --------------------------------------------------------------------------
  // Submit Meme Modal
  // --------------------------------------------------------------------------
  function initSubmitModal() {
    const modal = document.getElementById("submit-modal");
    const form = document.getElementById("submit-meme-form");
    const openBtns = [
      document.getElementById("open-submit-btn"),
      document.getElementById("open-submit-btn-2")
    ];
    const closeBtn = document.getElementById("close-submit-btn");
    const imgInput = document.getElementById("sub-image");

    const open = () => modal?.classList.add("open");
    const close = () => modal?.classList.remove("open");

    openBtns.forEach((b) => b?.addEventListener("click", open));
    closeBtn?.addEventListener("click", close);
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal?.classList.contains("open")) close();
    });

    imgInput?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) {
        submitUploadedDataUrl = null;
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        submitUploadedDataUrl = reader.result;
      };
      reader.readAsDataURL(file);
    });

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const newMeme = {
        id: "user-" + Date.now(),
        category: document.getElementById("sub-category").value,
        title: document.getElementById("sub-title").value.trim(),
        topText: document.getElementById("sub-top").value.trim(),
        bottomText: document.getElementById("sub-bottom").value.trim(),
        lore: document.getElementById("sub-lore").value.trim() || "Submitted by a fellow VITian.",
        author: document.getElementById("sub-author").value.trim() || "@anonymous_vitian",
        emoji: "🔥🫠",
        likes: 1,
        gradient: "linear-gradient(135deg, #2563eb, #059669)",
        imageDataUrl: submitUploadedDataUrl
      };

      customMemes.unshift(newMeme);
      allMemes.unshift(newMeme);
      saveJson(STORAGE_CUSTOM, customMemes);
      submitUploadedDataUrl = null;
      form.reset();
      close();
      activeCategory = "All";
      document.querySelectorAll("#category-filters .filter-pill").forEach((b) => {
        b.classList.toggle("active", b.dataset.category === "All");
      });
      sortMode = "newest";
      const sortEl = document.getElementById("sort-memes");
      if (sortEl) sortEl.value = "newest";
      renderFeed();
      renderFeaturedCard();
      updateStats();
      showToast("Meme dropped into the VIT Vault!");
    });
  }

  // --------------------------------------------------------------------------
  // GSAP & ScrollTrigger Storytelling
  // --------------------------------------------------------------------------
  function initScrollAnimations() {
    if (prefersReducedMotion || typeof window.gsap === "undefined") return;
    const gsap = window.gsap;

    if (typeof window.ScrollTrigger !== "undefined") {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Staggered character reveal for VIT.EXE wordmark
    const exeTitle = document.getElementById("hero-exe-title");
    if (exeTitle) {
      const text = exeTitle.textContent.trim();
      exeTitle.innerHTML = text
        .split("")
        .map((ch) =>
          `<span class="char-span ${ch === "." ? "char-dot" : ""}">${escapeHtml(ch)}</span>`
        )
        .join("");

      gsap.from(exeTitle.querySelectorAll(".char-span"), {
        y: 36,
        opacity: 0,
        rotateX: -40,
        duration: 0.65,
        stagger: 0.045,
        ease: "back.out(1.6)",
        clearProps: "transform,opacity"
      });
    }

    gsap.from(".vitals-chip", {
      y: 16,
      opacity: 0,
      duration: 0.45,
      stagger: 0.06,
      ease: "power2.out",
      clearProps: "transform,opacity"
    });

    gsap.from(".hero-headline, .hero-desc, .hero-cta-row, .hero-stats", {
      y: 22,
      opacity: 0,
      duration: 0.6,
      stagger: 0.08,
      delay: 0.14,
      ease: "power3.out",
      clearProps: "transform,opacity"
    });

    gsap.from(".hero-stage", {
      y: 28,
      opacity: 0,
      scale: 0.96,
      duration: 0.75,
      delay: 0.2,
      ease: "power3.out",
      clearProps: "transform,opacity"
    });

    if (typeof window.ScrollTrigger === "undefined") return;

    // Cinematic section reveals
    [".reach-strip", "#memes .section-head", "#studio .studio-panel", "#bunk-calc .calc-panel"].forEach(
      (selector) => {
        const el = document.querySelector(selector);
        if (!el) return;
        gsap.from(el, {
          y: 32,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true
          }
        });
      }
    );

    // Subtle scroll-linked hero deck parallax
    gsap.to(".deck-stack", {
      y: -26,
      ease: "none",
      scrollTrigger: {
        trigger: "#hero-section",
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });
  }
})();
