(() => {
  "use strict";

  const canvas = document.getElementById("sequence-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const stage = document.getElementById("stage");
  const heroTitle = document.getElementById("hero-title");
  const scrimTop = document.getElementById("scrim-top");
  const topNav = document.getElementById("top-nav");
  const navProgress = document.getElementById("nav-progress");
  const backToTop = document.getElementById("back-to-top");
  const navToggle = document.getElementById("nav-toggle");
  const navDrawer = document.getElementById("nav-drawer");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const navSections = ["combo", "anatomy", "specs", "routines", "reviews", "faq"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const preloader = document.getElementById("preloader");
  const preloaderBarFill = document.getElementById("preloader-bar-fill");
  const preloaderLabel = document.getElementById("preloader-label");
  const preloaderPct = document.getElementById("preloader-pct");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let manifest = null;
  let totalTimelineFrames = 0;
  let uniqueImages = [];
  let loadedFlags = [];
  let loadedCount = 0;
  let sequenceIndices = [];

  let targetProgress = 0;
  let smoothProgress = 0;
  let lastDrawnUniqueIndex = -1;
  let lastTitleSig = "";
  let canvasWidth = 0;
  let canvasHeight = 0;
  let lastFrameTime = performance.now();

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  function getStageProgress() {
    const rect = stage.getBoundingClientRect();
    const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
    return clamp01(-rect.top / scrollable);
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (w === canvasWidth && h === canvasHeight && canvas.width === Math.round(w * dpr)) {
      return;
    }
    canvasWidth = w;
    canvasHeight = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    lastDrawnUniqueIndex = -1;
    renderCurrentFrame();
  }

  function drawCoverImage(img) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;

    const cw = canvasWidth;
    const ch = canvasHeight;
    const imgRatio = iw / ih;
    const canvasRatio = cw / ch;

    let drawW;
    let drawH;
    let offsetX;
    let offsetY;

    if (canvasRatio > imgRatio) {
      drawW = cw;
      drawH = cw / imgRatio;
      offsetX = 0;
      offsetY = (ch - drawH) * 0.5;
    } else {
      drawH = ch;
      drawW = ch * imgRatio;
      offsetX = (cw - drawW) * 0.5;
      offsetY = 0;
    }

    ctx.fillStyle = "#0b0d10";
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  }

  function findNearestLoaded(uniqueIdx) {
    if (loadedFlags[uniqueIdx]) return uniqueIdx;
    const max = loadedFlags.length;
    for (let offset = 1; offset < max; offset++) {
      const left = uniqueIdx - offset;
      const right = uniqueIdx + offset;
      if (left >= 0 && loadedFlags[left]) return left;
      if (right < max && loadedFlags[right]) return right;
    }
    return -1;
  }

  function renderCurrentFrame() {
    if (!sequenceIndices.length) return;
    const timelineIdx = Math.round(smoothProgress * (totalTimelineFrames - 1));
    const desiredUniqueIdx = sequenceIndices[timelineIdx];
    const renderUniqueIdx = findNearestLoaded(desiredUniqueIdx);

    if (renderUniqueIdx !== -1 && renderUniqueIdx !== lastDrawnUniqueIndex) {
      drawCoverImage(uniqueImages[renderUniqueIdx]);
      lastDrawnUniqueIndex = renderUniqueIdx;
    }
  }

  function updateHeroTitle(p) {
    if (!heroTitle) return;
    // Stay fully visible through the scroll sequence and fade out right as the frames finish
    const fadeStart = 0.88;
    const fadeEnd = 1.0;
    let alpha = 1;
    if (p <= fadeStart) {
      alpha = 1;
    } else if (p >= fadeEnd) {
      alpha = 0;
    } else {
      const t = (p - fadeStart) / (fadeEnd - fadeStart);
      alpha = 1 - t * t * (3 - 2 * t);
    }

    const sig = alpha.toFixed(3);
    if (sig === lastTitleSig) return;
    lastTitleSig = sig;

    heroTitle.style.opacity = sig;
    if (scrimTop) scrimTop.style.opacity = sig;
    if (!prefersReducedMotion) {
      const lift = (1 - alpha) * -18;
      heroTitle.style.transform = `translate3d(-50%, calc(-50% + ${lift.toFixed(1)}px), 0)`;
    }
  }

  function buildLoadOrder(total) {
    const order = [];
    const seen = new Set();
    const push = (i) => {
      if (i >= 0 && i < total && !seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    };
    push(0);
    push(total - 1);
    for (const step of [16, 8, 4, 2, 1]) {
      for (let i = 0; i < total; i += step) push(i);
    }
    return order;
  }

  function loadImage(idx, url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        uniqueImages[idx] = img;
        loadedFlags[idx] = true;
        loadedCount++;
        resolve(true);
      };
      img.onerror = () => resolve(false);
      img.src = url;
    });
  }

  async function preloadFrames() {
    const totalUnique = manifest.files.length;
    uniqueImages = new Array(totalUnique);
    loadedFlags = new Array(totalUnique).fill(false);

    const order = buildLoadOrder(totalUnique);
    const initialRevealTarget = Math.min(12, totalUnique);
    let revealed = false;

    const updatePreloader = () => {
      if (revealed) return;
      const initPct = Math.min(100, Math.round((loadedCount / initialRevealTarget) * 100));
      preloaderBarFill.style.width = `${initPct}%`;
      preloaderPct.textContent = `${initPct}%`;
    };

    await loadImage(order[0], manifest.files[order[0]]);
    renderCurrentFrame();
    updatePreloader();

    let cursor = 1;
    const concurrency = 6;

    async function worker() {
      while (cursor < order.length) {
        const idx = order[cursor++];
        await loadImage(idx, manifest.files[idx]);
        if (!revealed && loadedCount >= initialRevealTarget) {
          revealed = true;
          preloaderLabel.textContent = "Ready";
          preloaderBarFill.style.width = "100%";
          preloaderPct.textContent = "100%";
          setTimeout(() => preloader.classList.add("is-hidden"), 120);
          renderCurrentFrame();
        } else if (revealed) {
          const desired = sequenceIndices[Math.round(smoothProgress * (totalTimelineFrames - 1))];
          if (idx === desired) renderCurrentFrame();
        }
        updatePreloader();
      }
    }

    const workers = [];
    for (let i = 0; i < concurrency; i++) workers.push(worker());
    await Promise.all(workers);

    if (!revealed) {
      revealed = true;
      preloader.classList.add("is-hidden");
    }
    renderCurrentFrame();
  }

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    targetProgress = getStageProgress();

    if (prefersReducedMotion) {
      smoothProgress = targetProgress;
    } else {
      const lerp = 1 - Math.exp(-dt * 12);
      smoothProgress += (targetProgress - smoothProgress) * lerp;
      if (Math.abs(targetProgress - smoothProgress) < 0.00025) {
        smoothProgress = targetProgress;
      }
    }

    renderCurrentFrame();
    updateHeroTitle(smoothProgress);
    requestAnimationFrame(tick);
  }

  function updateNavAppearance() {
    if (!topNav) return;
    const stageBottom = stage.offsetTop + stage.offsetHeight;
    const enteredStorefront = window.scrollY >= stageBottom - 68;
    topNav.classList.toggle("is-light", enteredStorefront);
    if (navDrawer) navDrawer.classList.toggle("is-light", enteredStorefront);

    // Update storefront reading progress rail
    if (navProgress) {
      const totalStorefrontScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight - stageBottom);
      const p = enteredStorefront ? clamp01((window.scrollY - stageBottom) / totalStorefrontScroll) : 0;
      navProgress.style.width = `${(p * 100).toFixed(2)}%`;
    }

    // Toggle floating Back-to-Top button inside storefront
    if (backToTop) {
      backToTop.classList.toggle("is-visible", window.scrollY >= stageBottom + 120);
    }

    // Highlight only when the section reaches the navbar, not while the
    // hero or the previous section is still occupying the viewport.
    let activeId = "";
    const probeY = window.scrollY + 68;
    for (const sec of navSections) {
      const sectionTop = sec.getBoundingClientRect().top + window.scrollY;
      if (probeY >= sectionTop) activeId = sec.id;
    }
    navLinks.forEach((link) => {
      const target = (link.getAttribute("href") || "").replace(/^#/, "");
      link.classList.toggle("is-active", activeId !== "" && target === activeId);
    });
  }

  function setupNavigation() {
    if (backToTop) {
      backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    if (navToggle && navDrawer) {
      navToggle.addEventListener("click", () => {
        const open = navDrawer.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(open));
      });
    }

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (navDrawer) {
          navDrawer.classList.remove("is-open");
          if (navToggle) navToggle.setAttribute("aria-expanded", "false");
        }
      });
    });

    window.addEventListener("scroll", updateNavAppearance, { passive: true });
    updateNavAppearance();
  }

  async function init() {
    resizeCanvas();
    setupNavigation();
    window.addEventListener("resize", () => {
      resizeCanvas();
      updateNavAppearance();
    }, { passive: true });

    try {
      const res = await fetch("./frames-manifest.json", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      manifest = await res.json();
      sequenceIndices = manifest.sequence;
      totalTimelineFrames = sequenceIndices.length;

      updateHeroTitle(getStageProgress());
      requestAnimationFrame(tick);
      await preloadFrames();
    } catch (err) {
      preloaderLabel.textContent = "Failed to load frames";
      preloaderPct.textContent = "ERR";
      console.error("Failed to initialize scroll sequence:", err);
    }
  }

  init();
})();
