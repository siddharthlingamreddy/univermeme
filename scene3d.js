// ==========================================================================
// VIT.EXE — Immersive 3D Spatial Stage (Three.js + Floating Meme Cards + Fallback)
// ==========================================================================

(function () {
  const canvas = document.getElementById("bg-3d");
  if (!canvas) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let mouseX = 0;
  let mouseY = 0;
  let scrollProgress = 0;

  const onPointerMove = (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  const onScroll = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgress = window.scrollY / maxScroll;
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  let initialized = false;

  if (typeof window.THREE !== "undefined") {
    try {
      initThreeScene(canvas);
      initialized = true;
    } catch {
      initialized = false;
    }
  }

  if (!initialized) {
    initFallback3DCanvas(canvas);
  }

  function createMemeCardTexture(THREE, meme, index) {
    const texCanvas = document.createElement("canvas");
    texCanvas.width = 256;
    texCanvas.height = 320;
    const ctx = texCanvas.getContext("2d");

    // Deep charcoal card body
    ctx.fillStyle = "#10131c";
    ctx.fillRect(0, 0, 256, 320);

    // Subtle gradient wash
    const grad = ctx.createLinearGradient(0, 0, 256, 320);
    grad.addColorStop(0, index % 2 === 0 ? "rgba(200, 255, 46, 0.22)" : "rgba(155, 92, 255, 0.24)");
    grad.addColorStop(1, "rgba(10, 12, 18, 0.94)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 320);

    // Crisp rim border
    ctx.strokeStyle = index % 2 === 0 ? "rgba(200, 255, 46, 0.65)" : "rgba(155, 92, 255, 0.65)";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 312);

    // Category pill header
    ctx.fillStyle = index % 2 === 0 ? "#c8ff2e" : "#9b5cff";
    ctx.font = "bold 13px monospace";
    ctx.fillText(String(meme.category || "VIT.EXE").toUpperCase(), 18, 32);

    // Emoji center
    ctx.font = "54px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(meme.emoji || "💀", 128, 156);

    // Top text snippet
    ctx.fillStyle = "#f3f4ee";
    ctx.font = "bold 15px sans-serif";
    const title = String(meme.title || "VIT LORE").slice(0, 24);
    ctx.fillText(title, 128, 224);

    // Bottom handle
    ctx.fillStyle = "rgba(243, 244, 238, 0.6)";
    ctx.font = "12px monospace";
    ctx.fillText("@vitvellore.exe", 128, 286);

    const texture = new THREE.CanvasTexture(texCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }

  function initThreeScene(targetCanvas) {
    const THREE = window.THREE;
    const isMobile = window.innerWidth < 768;

    const renderer = new THREE.WebGLRenderer({
      canvas: targetCanvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07080b, 0.032);

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      80
    );
    camera.position.set(0, 0, 14);

    // Architectural Rim Lighting (Lime + Purple + Cool Fill)
    const ambientLight = new THREE.AmbientLight(0xdbe4ff, 0.55);
    scene.add(ambientLight);

    const limeLight = new THREE.PointLight(0xc8ff2e, 22, 32, 1.4);
    limeLight.position.set(5.5, 4.5, 6);
    scene.add(limeLight);

    const purpleLight = new THREE.PointLight(0x9b5cff, 24, 34, 1.4);
    purpleLight.position.set(-6.5, -3.5, 5);
    scene.add(purpleLight);

    const cursorLight = new THREE.PointLight(0xc8ff2e, 14, 22, 1.6);
    cursorLight.position.set(0, 0, 7);
    scene.add(cursorLight);

    // Central Geometric Core (Behind hero stage)
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const coreGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x121520,
      roughness: 0.25,
      metalness: 0.72,
      flatShading: true
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(1.92, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xc8ff2e,
      wireframe: true,
      transparent: true,
      opacity: 0.26
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    coreGroup.add(wireMesh);

    const ringLimeGeo = new THREE.TorusGeometry(2.85, 0.035, 16, 96);
    const ringLimeMat = new THREE.MeshBasicMaterial({
      color: 0xc8ff2e,
      transparent: true,
      opacity: 0.45
    });
    const ringLime = new THREE.Mesh(ringLimeGeo, ringLimeMat);
    ringLime.rotation.x = Math.PI / 2.6;
    coreGroup.add(ringLime);

    const ringPurpleGeo = new THREE.TorusGeometry(3.45, 0.03, 16, 96);
    const ringPurpleMat = new THREE.MeshBasicMaterial({
      color: 0x9b5cff,
      transparent: true,
      opacity: 0.4
    });
    const ringPurple = new THREE.Mesh(ringPurpleGeo, ringPurpleMat);
    ringPurple.rotation.y = Math.PI / 3.1;
    coreGroup.add(ringPurple);

    // Floating 3D Meme Cards (sampled from VIT_MEMES)
    const memes = Array.isArray(window.VIT_MEMES) && window.VIT_MEMES.length
      ? window.VIT_MEMES.slice(0, isMobile ? 4 : 6)
      : [{ title: "FFCS AT 12 AM", category: "FFCS", emoji: "💀" }];

    const cardGeo = new THREE.PlaneGeometry(1.55, 1.94);
    const cardTextures = [];
    const cardMaterials = [];
    const floatingCards = [];

    const cardAnchors = [
      [-6.2, 2.8, -3.2],
      [6.4, -2.6, -2.8],
      [-5.6, -2.9, -4.5],
      [5.8, 3.2, -4.4],
      [-2.2, 4.4, -6.2],
      [1.8, -4.2, -5.8]
    ];

    memes.forEach((meme, idx) => {
      const tex = createMemeCardTexture(THREE, meme, idx);
      cardTextures.push(tex);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.35,
        metalness: 0.15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.88
      });
      cardMaterials.push(mat);

      const mesh = new THREE.Mesh(cardGeo, mat);
      const anchor = cardAnchors[idx % cardAnchors.length];
      mesh.position.set(anchor[0], anchor[1], anchor[2]);
      mesh.rotation.set(
        (idx % 2 === 0 ? 1 : -1) * 0.18,
        (idx % 3 - 1) * 0.35,
        (idx % 2 === 0 ? -1 : 1) * 0.08
      );
      mesh.userData = {
        baseX: anchor[0],
        baseY: anchor[1],
        baseZ: anchor[2],
        speed: 0.45 + idx * 0.12,
        phase: idx * 1.15
      };
      scene.add(mesh);
      floatingCards.push(mesh);
    });

    // Subtle Starfield Dust Particles
    const particleCount = isMobile ? 70 : 140;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 3;
    }
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xc8ff2e,
      size: 0.055,
      transparent: true,
      opacity: 0.45
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const updateLayout = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      if (w < 1024) {
        coreGroup.position.set(0, 1.8, -4.5);
        coreGroup.scale.setScalar(0.75);
      } else {
        coreGroup.position.set(3.4, 0.1, -2.5);
        coreGroup.scale.setScalar(1);
      }
    };

    updateLayout();
    window.addEventListener("resize", updateLayout);

    let rafId = null;
    let isDisposed = false;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      if (isDisposed) return;

      const t = clock.getElapsedTime();
      const motionMult = prefersReducedMotion ? 0 : 1;

      coreMesh.rotation.y += 0.0032 * motionMult;
      coreMesh.rotation.x += 0.0018 * motionMult;
      wireMesh.rotation.y -= 0.0022 * motionMult;
      ringLime.rotation.z += 0.0045 * motionMult;
      ringPurple.rotation.x -= 0.0038 * motionMult;

      const baseCoreY = window.innerWidth < 1024 ? 1.8 : 0.1;
      coreGroup.position.y = baseCoreY + Math.sin(t * 0.9) * 0.22 * motionMult - scrollProgress * 2.2;

      floatingCards.forEach((card, idx) => {
        const d = card.userData;
        card.position.y = d.baseY + Math.sin(t * d.speed + d.phase) * 0.36 * motionMult - scrollProgress * 1.4;
        card.position.x = d.baseX + mouseX * (0.35 + idx * 0.05);
        card.rotation.y += 0.0024 * (idx % 2 === 0 ? 1 : -1) * motionMult;
      });

      particles.rotation.y = t * 0.015 * motionMult;

      cursorLight.position.x += (mouseX * 7 - cursorLight.position.x) * 0.08;
      cursorLight.position.y += (mouseY * 5 - cursorLight.position.y) * 0.08;

      const targetCamX = mouseX * 0.65;
      const targetCamY = mouseY * 0.4 - scrollProgress * 2.4;
      const targetCamZ = 14 - scrollProgress * 2.2;

      camera.position.x += (targetCamX - camera.position.x) * 0.05;
      camera.position.y += (targetCamY - camera.position.y) * 0.05;
      camera.position.z += (targetCamZ - camera.position.z) * 0.05;
      camera.lookAt(0, -scrollProgress * 1.3, -1);

      renderer.render(scene, camera);

      if (!prefersReducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (!prefersReducedMotion && !rafId && !isDisposed) {
        clock.getDelta();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    renderFrame();

    window.VIT_SCENE_DISPOSE = () => {
      isDisposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateLayout);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);

      [coreGeo, wireGeo, ringLimeGeo, ringPurpleGeo, cardGeo, particleGeo].forEach((g) => g.dispose());
      [coreMat, wireMat, ringLimeMat, ringPurpleMat, particleMat, ...cardMaterials].forEach((m) => m.dispose());
      cardTextures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }

  // Graceful 2D Projected Fallback (No WebGL / Offline)
  function initFallback3DCanvas(targetCanvas) {
    const ctx = targetCanvas.getContext("2d");
    if (!ctx) return;

    function resize() {
      targetCanvas.width = window.innerWidth;
      targetCanvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const nodes = Array.from({ length: 28 }, (_, i) => ({
      x: (Math.random() - 0.5) * 1600,
      y: (Math.random() - 0.5) * 1000,
      z: Math.random() * 820 + 160,
      w: i % 4 === 0 ? 54 : 14,
      h: i % 4 === 0 ? 70 : 14,
      isCard: i % 4 === 0,
      color: i % 2 === 0 ? "#c8ff2e" : "#9b5cff"
    }));

    let rafId = null;
    function draw() {
      const w = targetCanvas.width;
      const h = targetCanvas.height;
      ctx.clearRect(0, 0, w, h);

      const fov = 460;
      for (const n of nodes) {
        if (!prefersReducedMotion) {
          n.z -= 0.75;
          if (n.z < 90) n.z = 980;
        }

        const scale = fov / (fov + n.z);
        const sx = w / 2 + (n.x + mouseX * 120) * scale;
        const sy = h / 2 + (n.y + mouseY * 80 - scrollProgress * 220) * scale;

        ctx.globalAlpha = Math.min(0.32, scale * 0.52);
        if (n.isCard) {
          const cw = n.w * scale;
          const ch = n.h * scale;
          ctx.strokeStyle = n.color;
          ctx.lineWidth = 1.4;
          ctx.strokeRect(sx - cw / 2, sy - ch / 2, cw, ch);
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(2, n.w * 0.45 * scale), 0, Math.PI * 2);
          ctx.fillStyle = n.color;
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      }
    }

    draw();

    window.VIT_SCENE_DISPOSE = () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
    };
  }
})();
