// ==========================================================================
// VIT.EXE — Interactive 3D Meme Feed, PNG Exporter, Studio & Reach Tools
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

  let likedIds = loadJson(STORAGE_LIKES, []);
  let customMemes = loadJson(STORAGE_CUSTOM, []);
  let allMemes = [...customMemes, ...(window.VIT_MEMES || [])];

  let activeCategory = "All";
  let searchQuery = "";
  let sortMode = "trending";
  let featuredIndex = 0;

  let studioUploadedImg = null;
  let submitUploadedDataUrl = null;

  const memeGrid = document.getElementById("meme-grid");
  const featuredCard = document.getElementById("featured-3d-card");
  const featuredFront = document.getElementById("featured-front");
  const featuredBack = document.getElementById("featured-back");
  const featuredCounter = document.getElementById("featured-counter");
  const toastEl = document.getElementById("toast");

  initThemeToggle();
  initCommunityLinks();
  initHeroFeaturedCard();
  initFiltersAndSearch();
  initStudio();
  initBunkCalculator();
  initSubmitModal();
  renderFeed();
  updateStats();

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

  // --------------------------------------------------------------------------
  // Light / Dark Mode Toggle (Like VITals!)
  // --------------------------------------------------------------------------
  function initThemeToggle() {
    const btn = document.getElementById("theme-toggle-btn");
    const saved = localStorage.getItem(STORAGE_THEME) || "light";
    applyTheme(saved);

    btn?.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem(STORAGE_THEME, next);
    });

    function applyTheme(theme) {
      if (theme === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        if (btn) btn.textContent = "☀️ Light";
      } else {
        document.documentElement.removeAttribute("data-theme");
        if (btn) btn.textContent = "🌙 Dark";
      }
    }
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
  // 3D Hero Featured Flip Card
  // --------------------------------------------------------------------------
  function initHeroFeaturedCard() {
    if (!featuredCard) return;

    renderFeaturedCard();

    featuredCard.addEventListener("pointermove", (e) => {
      if (featuredCard.classList.contains("is-flipped")) return;
      const rect = featuredCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotY = (x - 0.5) * 18;
      const rotX = (0.5 - y) * 16;
      featuredCard.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      featuredCard.style.setProperty("--mx", `${x * 100}%`);
      featuredCard.style.setProperty("--my", `${y * 100}%`);
    });

    featuredCard.addEventListener("pointerleave", () => {
      if (!featuredCard.classList.contains("is-flipped")) {
        featuredCard.style.transform = "rotateX(0deg) rotateY(0deg)";
      }
    });

    featuredCard.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      featuredCard.classList.toggle("is-flipped");
    });

    document.getElementById("prev-featured-btn")?.addEventListener("click", () => {
      featuredIndex = (featuredIndex - 1 + allMemes.length) % allMemes.length;
      featuredCard.classList.remove("is-flipped");
      renderFeaturedCard();
    });

    document.getElementById("next-featured-btn")?.addEventListener("click", () => {
      featuredIndex = (featuredIndex + 1) % allMemes.length;
      featuredCard.classList.remove("is-flipped");
      renderFeaturedCard();
    });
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
        ${meme.imageDataUrl ? `<img class="uploaded-meme-img" src="${meme.imageDataUrl}" alt="${escapeHtml(meme.title)}" />` : ""}
        <div class="meme-caption-top">${escapeHtml(meme.topText)}</div>
        <div class="meme-art-center">
          ${meme.imageDataUrl ? "" : `<div class="meme-emoji-stage">${escapeHtml(meme.emoji || "🔥")}</div>`}
          ${meme.snippet ? `<div class="meme-ui-snippet">${escapeHtml(meme.snippet)}</div>` : ""}
        </div>
        <div class="meme-caption-bottom">${escapeHtml(meme.bottomText)}</div>
        <span class="meme-watermark">${escapeHtml(cfg.pageHandle)}</span>
      </div>
      <div class="meme-actions">
        <span style="font-family:var(--font-mono); font-size:0.74rem; font-weight:700; color:var(--c-orange);">
          🔥 ${formatNumber(getLikeCount(meme))} VITians relate
        </span>
        <button class="action-btn" id="featured-download-btn" type="button">⬇ PNG</button>
      </div>
    `;

    featuredBack.innerHTML = `
      <div class="meme-meta-top">
        <span class="meme-tag tag-vtop">VIT LORE</span>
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
      exportMemeToPng(meme);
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
  // Filter, Search, Sort & Meme Grid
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

    if (list.length === 0) {
      memeGrid.innerHTML = `
        <div class="panel-card" style="grid-column: 1 / -1; text-align:center;">
          <h3 style="margin-top:0;">No VIT memes matched "${escapeHtml(searchQuery)}"</h3>
          <p style="color:var(--text-muted);">Be the first to drop this meme in the vault!</p>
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
              ${meme.imageDataUrl ? `<img class="uploaded-meme-img" src="${meme.imageDataUrl}" alt="${escapeHtml(meme.title)}" />` : ""}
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

    attachCardInteractions();
  }

  function attachCardInteractions() {
    const cards = memeGrid.querySelectorAll(".meme-card");
    cards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotY = (x - 0.5) * 10;
        const rotX = (0.5 - y) * 10;
        card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
        card.style.setProperty("--gx", `${x * 100}%`);
        card.style.setProperty("--gy", `${y * 100}%`);
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });

      card.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-action]");
        if (!btn) return;
        const id = card.dataset.id;
        const meme = allMemes.find((m) => m.id === id);
        if (!meme) return;

        const action = btn.dataset.action;
        if (action === "like") {
          toggleLike(meme.id);
        } else if (action === "whatsapp") {
          shareMemeOnWhatsApp(meme);
        } else if (action === "download") {
          exportMemeToPng(meme);
        }
      });
    });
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
  // Canvas PNG Exporter (Watermarked Multi-Color Cards)
  // --------------------------------------------------------------------------
  function exportMemeToPng(meme) {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 900;
    const ctx = canvas.getContext("2d");

    renderMemeGraphicToCanvas(ctx, 900, 900, {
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

      // Clean subtle dot pattern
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
        topV.addColorStop(0, "rgba(15,23,42,0.72)");
        topV.addColorStop(1, "rgba(15,23,42,0)");
        ctx.fillStyle = topV;
        ctx.fillRect(0, 0, w, h * 0.34);

        const botV = ctx.createLinearGradient(0, h * 0.62, 0, h);
        botV.addColorStop(0, "rgba(15,23,42,0)");
        botV.addColorStop(1, "rgba(15,23,42,0.82)");
        ctx.fillStyle = botV;
        ctx.fillRect(0, h * 0.62, w, h * 0.38);

        // Category pill label
        ctx.fillStyle = "#fde68a";
        ctx.font = `700 ${Math.round(w * 0.026)}px "JetBrains Mono", monospace`;
        ctx.textAlign = "left";
        ctx.fillText(`VIT VELLORE • ${String(data.category || "MEME").toUpperCase()}`, w * 0.06, h * 0.07);

        // Top caption
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.font = `800 ${Math.round(w * 0.05)}px "Plus Jakarta Sans", sans-serif`;
        drawWrappedText(ctx, String(data.topText || "").toUpperCase(), w / 2, h * 0.15, w * 0.86, w * 0.06);

        if (!data.hasImage) {
          ctx.font = `${Math.round(w * 0.15)}px sans-serif`;
          ctx.fillText(data.emoji || "💀", w / 2, h * 0.48);

          if (data.snippet) {
            ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
            roundRect(ctx, w * 0.08, h * 0.54, w * 0.84, h * 0.13, 18);
            ctx.fill();
            ctx.strokeStyle = "rgba(255,255,255,0.28)";
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.fillStyle = "#f8fafc";
            ctx.font = `500 ${Math.round(w * 0.024)}px "JetBrains Mono", monospace`;
            drawWrappedText(ctx, data.snippet, w / 2, h * 0.59, w * 0.76, w * 0.032);
          }
        }

        // Bottom punchline
        ctx.fillStyle = "#fef08a";
        ctx.font = `800 ${Math.round(w * 0.048)}px "Plus Jakarta Sans", sans-serif`;
        drawWrappedText(ctx, String(data.bottomText || "").toUpperCase(), w / 2, h * 0.79, w * 0.86, w * 0.058);

        // Watermark
        ctx.fillStyle = "rgba(255,255,255,0.85)";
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
  // Meme Studio (Live Canvas Preview + PNG Download + Add to Feed)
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

    const redraw = () => {
      renderMemeGraphicToCanvas(ctx, canvas.width, canvas.height, {
        topText: topEl.value,
        bottomText: botEl.value,
        emoji: emojiEl.value || "🔥",
        category: "VIT STUDIO",
        palette: palettes[tplEl.value] || palettes.vtop,
        imageObj: studioUploadedImg
      });
    };

    [tplEl, topEl, emojiEl, botEl].forEach((el) => el?.addEventListener("input", redraw));

    uploadEl?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) {
        studioUploadedImg = null;
        redraw();
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          studioUploadedImg = img;
          redraw();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("download-studio-btn")?.addEventListener("click", () => {
      const link = document.createElement("a");
      link.download = `vit-custom-meme-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("Custom VIT meme downloaded!");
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
      updateStats();
      showToast("Added your meme to the live feed!");
      document.getElementById("memes")?.scrollIntoView({ behavior: "smooth" });
    });

    redraw();
  }

  // --------------------------------------------------------------------------
  // 75% Attendance Bunk-O-Meter
  // --------------------------------------------------------------------------
  function initBunkCalculator() {
    const attEl = document.getElementById("calc-attended");
    const totEl = document.getElementById("calc-total");
    const tgtEl = document.getElementById("calc-target");
    const pctEl = document.getElementById("calc-percent");
    const barEl = document.getElementById("calc-bar");
    const verEl = document.getElementById("calc-verdict");

    if (!attEl || !totEl || !tgtEl) return;

    const compute = () => {
      const attended = Math.max(0, Number(attEl.value) || 0);
      const total = Math.max(1, Number(totEl.value) || 1);
      const target = Math.min(99, Math.max(50, Number(tgtEl.value) || 75));

      const pct = Math.min(100, (attended / total) * 100);
      pctEl.textContent = `${pct.toFixed(1)}%`;
      barEl.style.width = `${Math.min(100, pct)}%`;

      const ratio = target / 100;
      if (pct >= target) {
        const canBunk = Math.floor(attended / ratio - total);
        if (canBunk > 0) {
          verEl.style.color = "var(--c-green)";
          verEl.textContent = `Safe zone! You can bunk ${canBunk} class${canBunk > 1 ? "es" : ""} and stay >= ${target}%.`;
        } else {
          verEl.style.color = "var(--c-amber)";
          verEl.textContent = `On the razor edge! Attend the next class to keep >= ${target}%.`;
        }
      } else {
        const needAttend = Math.ceil((ratio * total - attended) / (1 - ratio));
        verEl.style.color = "var(--c-red)";
        verEl.textContent = `Debar alert! Attend ${Math.max(1, needAttend)} classes straight (or pray for OD).`;
      }
    };

    [attEl, totEl, tgtEl].forEach((el) => el.addEventListener("input", compute));
    compute();

    document.getElementById("share-bunk-btn")?.addEventListener("click", () => {
      const msg = `My VIT attendance status right now: ${pctEl.textContent} — "${verEl.textContent}" 😭 Check yours on ${window.location.href}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    });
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
      updateStats();
      showToast("Meme dropped into the VIT Vault!");
    });
  }
})();
