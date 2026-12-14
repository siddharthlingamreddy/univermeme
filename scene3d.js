// ==========================================================================
// VIT.EXE — 3D Tactile Multi-Color Campus Scene (Three.js + Graceful Fallback)
// ==========================================================================

(function () {
  const canvas = document.getElementById("bg-3d");
  if (!canvas) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let mouseX = 0;
  let mouseY = 0;
  let scrollProgress = 0;

  window.addEventListener(
    "pointermove",
    (e) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );

  window.addEventListener(
    "scroll",
    () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = window.scrollY / maxScroll;
    },
    { passive: true }
  );

  if (typeof window.THREE !== "undefined") {
    initThreeScene(canvas);
  } else {
    initFallback3DCanvas(canvas);
  }

  function initThreeScene(targetCanvas) {
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({
      canvas: targetCanvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.z = 12;

    // Soft daylight studio lighting (clean & realistic, no neon glow)
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xdbeafe, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.25);
    keyLight.position.set(6, 8, 7);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.65);
    fillLight.position.set(-7, -4, 4);
    scene.add(fillLight);

    // Real multi-color student palette (Cobalt, Emerald, Marigold, Coral, Sky, Orange)
    const multiColors = [0x2563eb, 0x059669, 0xf59e0b, 0xef4444, 0x0891b2, 0xea580c];

    // Hero floating tactile 3D cluster on the right
    const heroCluster = new THREE.Group();
    heroCluster.position.set(3.5, 0.2, -1.5);
    scene.add(heroCluster);

    const centerSphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 2),
      new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        roughness: 0.28,
        metalness: 0.08
      })
    );
    heroCluster.add(centerSphere);

    const ringEmerald = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.16, 20, 80),
      new THREE.MeshStandardMaterial({
        color: 0x059669,
        roughness: 0.3,
        metalness: 0.05
      })
    );
    ringEmerald.rotation.x = Math.PI / 2.8;
    heroCluster.add(ringEmerald);

    const ringAmber = new THREE.Mesh(
      new THREE.TorusGeometry(2.75, 0.11, 20, 80),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.32,
        metalness: 0.05
      })
    );
    ringAmber.rotation.y = Math.PI / 3.2;
    heroCluster.add(ringAmber);

    // Floating colorful 3D campus objects across depth
    const floatingShapes = [];
    const geometries = [
      new THREE.BoxGeometry(0.68, 0.68, 0.68),
      new THREE.SphereGeometry(0.42, 24, 24),
      new THREE.TorusGeometry(0.4, 0.14, 16, 40),
      new THREE.ConeGeometry(0.45, 0.8, 24),
      new THREE.CylinderGeometry(0.32, 0.32, 0.78, 24)
    ];

    for (let i = 0; i < 16; i++) {
      const geo = geometries[i % geometries.length];
      const mat = new THREE.MeshStandardMaterial({
        color: multiColors[i % multiColors.length],
        roughness: 0.34,
        metalness: 0.06,
        transparent: true,
        opacity: 0.78
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 21,
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 9 - 3
      );
      mesh.userData = {
        baseY: mesh.position.y,
        speed: 0.35 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        rotX: (Math.random() - 0.5) * 0.012,
        rotY: (Math.random() - 0.5) * 0.012
      };
      scene.add(mesh);
      floatingShapes.push(mesh);
    }

    function onResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);

      if (window.innerWidth < 960) {
        heroCluster.position.set(0, 2.1, -3.5);
        heroCluster.scale.setScalar(0.72);
      } else {
        heroCluster.position.set(3.5, 0.2, -1.5);
        heroCluster.scale.setScalar(1);
      }
    }
    onResize();
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();

    function animate() {
      const t = clock.getElapsedTime();
      const motionMult = prefersReducedMotion ? 0.15 : 1;

      centerSphere.rotation.y += 0.004 * motionMult;
      centerSphere.rotation.x += 0.002 * motionMult;
      ringEmerald.rotation.z += 0.006 * motionMult;
      ringEmerald.rotation.y += 0.003 * motionMult;
      ringAmber.rotation.x -= 0.005 * motionMult;
      ringAmber.rotation.z -= 0.003 * motionMult;

      heroCluster.position.y =
        (window.innerWidth < 960 ? 2.1 : 0.2) + Math.sin(t * 1.1) * 0.22 * motionMult;

      for (const s of floatingShapes) {
        s.rotation.x += s.userData.rotX * motionMult;
        s.rotation.y += s.userData.rotY * motionMult;
        s.position.y =
          s.userData.baseY + Math.sin(t * s.userData.speed + s.userData.phase) * 0.4 * motionMult;
      }

      const targetCamX = mouseX * 0.7;
      const targetCamY = mouseY * 0.45 - scrollProgress * 1.8;
      const targetCamZ = 12 - scrollProgress * 1.6;

      camera.position.x += (targetCamX - camera.position.x) * 0.05;
      camera.position.y += (targetCamY - camera.position.y) * 0.05;
      camera.position.z += (targetCamZ - camera.position.z) * 0.05;
      camera.lookAt(0, -scrollProgress * 1.0, 0);

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }

    animate();
  }

  // Soft multi-color 3D-projected fallback when offline
  function initFallback3DCanvas(targetCanvas) {
    const ctx = targetCanvas.getContext("2d");
    if (!ctx) return;

    function resize() {
      targetCanvas.width = window.innerWidth;
      targetCanvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const palette = ["#2563eb", "#059669", "#f59e0b", "#ef4444", "#0891b2", "#ea580c"];
    const dots = Array.from({ length: 42 }, (_, i) => ({
      x: (Math.random() - 0.5) * 1500,
      y: (Math.random() - 0.5) * 950,
      z: Math.random() * 800 + 140,
      size: 10 + Math.random() * 14,
      color: palette[i % palette.length]
    }));

    function draw() {
      const w = targetCanvas.width;
      const h = targetCanvas.height;
      ctx.clearRect(0, 0, w, h);

      const fov = 450;
      for (const d of dots) {
        d.z -= prefersReducedMotion ? 0.15 : 0.9;
        if (d.z < 80) d.z = 940;

        const scale = fov / (fov + d.z);
        const sx = w / 2 + (d.x + mouseX * 110) * scale;
        const sy = h / 2 + (d.y + mouseY * 80 - scrollProgress * 200) * scale;
        const r = Math.max(3, d.size * scale);

        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = d.color;
        ctx.globalAlpha = Math.min(0.45, scale * 0.6);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }

    draw();
  }
})();
