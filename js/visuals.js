/* =====================================================================
   THE AFTAB ARCHIVE — CINEMATIC COSMIC VISUAL ENGINE
   1) 5.6s Big Bang Star Blast -> Extended Glowing Earth Zoom-Out Intro
   2) Live Deep Universe: Spiral Galaxy + Side Nebulae + Frequent Asteroids
      + 2 Distant Animated Mini Black Holes + Pause/Resume Battery Mode
   3) 14-Style Deterministic High-Res Art Renderer for 36 Visual Artifacts
   ===================================================================== */
window.ArchiveVisuals = (() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let galaxyPaused = false;
  let galaxyLoopFn = null;
  let galaxyDrawFn = null;

  /* ===============================================================
     1. EXTENDED 5.6s BIG BANG -> EARTH TO DEEP UNIVERSE INTRO
     =============================================================== */
  function playCosmicIntro(forceReplay = false) {
    const overlay = document.getElementById('introOverlay');
    const canvas = document.getElementById('introCanvas');
    const copy = document.getElementById('introCopy');
    const skipBtn = document.getElementById('introSkip');
    if (!overlay || !canvas) return;

    if (reducedMotion || (!forceReplay && sessionStorage.getItem('aftab_intro_seen'))) {
      overlay.classList.add('done');
      return;
    }

    overlay.classList.remove('done');
    copy.classList.remove('show');

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = canvas.width = window.innerWidth * dpr;
    let H = canvas.height = window.innerHeight * dpr;
    let cx = W / 2, cy = H / 2;

    const particles = [];
    for (let i = 0; i < 380; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.7 + Math.pow(Math.random(), 1.75) * 14;
      const hPick = Math.random();
      particles.push({
        angle,
        speed,
        dist: 0,
        size: (0.8 + Math.random() * 2.5) * dpr,
        color: hPick > 0.78 ? '#9ec5ff' : hPick > 0.35 ? '#e6b277' : '#d67438',
        alpha: 0.45 + Math.random() * 0.55
      });
    }

    const warpStars = [];
    for (let i = 0; i < 200; i++) {
      warpStars.push({
        x: (Math.random() - 0.5) * W * 1.8,
        y: (Math.random() - 0.5) * H * 1.8,
        z: Math.random() * 1100 + 100
      });
    }

    const start = performance.now();
    let rafId = 0;
    let finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(rafId);
      sessionStorage.setItem('aftab_intro_seen', '1');
      overlay.classList.add('done');
    }

    skipBtn.onclick = finish;

    function render(now) {
      const t = (now - start) / 1000;
      ctx.fillStyle = '#040303';
      ctx.fillRect(0, 0, W, H);

      /* PHASE 1 (0 - 0.9s): Singularity Core Pulsing */
      if (t < 0.9) {
        const p = t / 0.9;
        const r = (4 + Math.sin(p * Math.PI * 3.5) * 3 + p * 14) * dpr;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 13);
        g.addColorStop(0, '#fff7e8');
        g.addColorStop(0.22, 'rgba(227, 172, 114, 0.9)');
        g.addColorStop(0.6, 'rgba(200, 116, 58, 0.28)');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 13, 0, Math.PI * 2);
        ctx.fill();
      }

      /* PHASE 2 (0.9s+): BIG BANG STAR BLAST + DOUBLE SHOCKWAVE */
      if (t >= 0.9) {
        const bt = t - 0.9;
        const flashAlpha = Math.max(0, 1 - bt * 1.65);
        if (flashAlpha > 0) {
          const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.72);
          fg.addColorStop(0, `rgba(255, 244, 224, ${flashAlpha})`);
          fg.addColorStop(0.35, `rgba(227, 172, 114, ${flashAlpha * 0.62})`);
          fg.addColorStop(1, 'transparent');
          ctx.fillStyle = fg;
          ctx.fillRect(0, 0, W, H);
        }

        for (let ring = 0; ring < 2; ring++) {
          const ringR = Math.max(0, (bt - ring * 0.22)) * Math.min(W, H) * 0.68;
          const ringAlpha = Math.max(0, 0.72 - bt * 0.36);
          if (ringAlpha > 0 && ringR > 0) {
            ctx.strokeStyle = ring === 0
              ? `rgba(227, 172, 114, ${ringAlpha})`
              : `rgba(140, 188, 255, ${ringAlpha * 0.55})`;
            ctx.lineWidth = (2.5 - ring) * dpr;
            ctx.beginPath();
            ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        for (const p of particles) {
          p.dist += p.speed * dpr * Math.max(0.22, 1.25 - bt * 0.28);
          const x = cx + Math.cos(p.angle) * p.dist;
          const y = cy + Math.sin(p.angle) * p.dist;
          ctx.globalAlpha = Math.max(0, p.alpha * (1 - bt * 0.16));
          ctx.fillStyle = p.color;
          ctx.fillRect(x, y, p.size, p.size);
        }
        ctx.globalAlpha = 1;
      }

      /* PHASE 3 (1.7s - 5.6s): EXTENDED GLOWING EARTH PULLING BACK INTO DEEP COSMOS */
      if (t >= 1.7) {
        const et = t - 1.7;
        if (et > 0.75) copy.classList.add('show');

        // 3D Starfield Warp Speed
        for (const s of warpStars) {
          s.z -= 9.5;
          if (s.z <= 12) s.z = 1100;
          const sx = cx + (s.x / s.z) * 300;
          const sy = cy + (s.y / s.z) * 300;
          const size = Math.max(0.9, (1 - s.z / 1100) * 3.3) * dpr;
          ctx.fillStyle = 'rgba(241, 233, 220, 0.85)';
          ctx.fillRect(sx, sy, size, size);
        }

        // Earth smoothly zooms out across 3.9 seconds into the Pale Blue Dot
        const earthScale = Math.max(0.05, 1.08 - et * 0.26);
        const earthR = Math.min(W, H) * 0.19 * earthScale;
        const earthAlpha = Math.min(1, et * 1.4) * Math.max(0.18, 1 - Math.max(0, et - 2.6) * 0.55);

        ctx.save();
        ctx.globalAlpha = earthAlpha;

        // Atmospheric blue-gold halo
        const atmo = ctx.createRadialGradient(cx, cy, earthR * 0.85, cx, cy, earthR * 2.05);
        atmo.addColorStop(0, 'rgba(100, 182, 255, 0.62)');
        atmo.addColorStop(0.45, 'rgba(62, 130, 215, 0.2)');
        atmo.addColorStop(1, 'transparent');
        ctx.fillStyle = atmo;
        ctx.beginPath();
        ctx.arc(cx, cy, earthR * 2.05, 0, Math.PI * 2);
        ctx.fill();

        // Planet sphere
        const planet = ctx.createRadialGradient(cx - earthR * 0.34, cy - earthR * 0.3, earthR * 0.08, cx, cy, earthR);
        planet.addColorStop(0, '#78c4ff');
        planet.addColorStop(0.44, '#1f5e9e');
        planet.addColorStop(0.82, '#091d3b');
        planet.addColorStop(1, '#030710');
        ctx.fillStyle = planet;
        ctx.beginPath();
        ctx.arc(cx, cy, earthR, 0, Math.PI * 2);
        ctx.fill();

        // Gently rotating continent & cloud wisps
        const drift = et * earthR * 0.14;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, earthR, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = 'rgba(128, 214, 168, 0.32)';
        ctx.beginPath();
        ctx.ellipse(cx - earthR * 0.22 + drift, cy - earthR * 0.12, earthR * 0.36, earthR * 0.18, 0.35, 0, Math.PI * 2);
        ctx.ellipse(cx + earthR * 0.26 + drift * 0.8, cy + earthR * 0.2, earthR * 0.28, earthR * 0.15, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.beginPath();
        ctx.ellipse(cx - earthR * 0.05 + drift * 1.15, cy - earthR * 0.36, earthR * 0.44, earthR * 0.09, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.restore();
      }

      if (t < 5.6) {
        rafId = requestAnimationFrame(render);
      } else {
        finish();
      }
    }

    rafId = requestAnimationFrame(render);
  }

  /* ===============================================================
     2. LIVE DEEP UNIVERSE: SPIRAL GALAXY + SIDE NEBULAE + ASTEROIDS
        + 2 DISTANT MINI BLACK HOLES (EVENT HORIZONS) + BATTERY TOGGLE
     =============================================================== */
  function initGalaxy() {
    const c = document.getElementById('sky');
    if (!c) return;
    const g = c.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let W, H, arms = [], stars = [], asteroids = [];
    let mx = 0, my = 0, tx = 0, ty = 0, t = 0;

    galaxyPaused = localStorage.getItem('aftab_galaxy_paused') === '1';

    function build() {
      W = c.width = window.innerWidth * dpr;
      H = c.height = window.innerHeight * dpr;
      const count = window.innerWidth < 720 ? 640 : 1280;
      arms = [];
      stars = [];
      for (let i = 0; i < count; i++) {
        const r = Math.pow(Math.random(), 0.72) * 0.54;
        const arm = i % 3;
        const angle = r * 9.2 + arm * ((Math.PI * 2) / 3) + (Math.random() - 0.5) * 0.58;
        arms.push({ r, a: angle, z: Math.random(), h: Math.random() });
      }
      for (let i = 0; i < 210; i++) {
        stars.push({
          x: Math.random() * W,
          y: Math.random() * H,
          p: Math.random() * Math.PI * 2,
          s: Math.random() * 1.45 + 0.35
        });
      }
    }

    function spawnAsteroid() {
      const fromRight = Math.random() > 0.55;
      const speed = (5.5 + Math.random() * 6.5) * dpr;
      const angle = fromRight ? (Math.PI * 0.72 + Math.random() * 0.22) : (Math.PI * 0.12 + Math.random() * 0.22);
      asteroids.push({
        x: fromRight ? W * (0.45 + Math.random() * 0.6) : Math.random() * W * 0.7,
        y: Math.random() * H * 0.55,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: (28 + Math.random() * 44) * dpr,
        thick: (1.1 + Math.random() * 1.4) * dpr,
        life: 1,
        hue: Math.random() > 0.35 ? '#f5cfa0' : '#b7d4ff'
      });
    }

    function drawMiniBlackHole(bx, by, radius, rotOffset) {
      g.save();
      g.translate(bx, by);
      // Gravitational lensing outer aura
      const aura = g.createRadialGradient(0, 0, radius * 0.9, 0, 0, radius * 3.8);
      aura.addColorStop(0, 'rgba(232, 168, 102, 0.36)');
      aura.addColorStop(0.45, 'rgba(200, 116, 58, 0.14)');
      aura.addColorStop(1, 'transparent');
      g.fillStyle = aura;
      g.beginPath();
      g.arc(0, 0, radius * 3.8, 0, Math.PI * 2);
      g.fill();

      // Rotating accretion disk
      g.rotate(rotOffset);
      for (let k = 0; k < 3; k++) {
        const ringR = radius * (1.7 + k * 0.42);
        const startA = t * (0.7 + k * 0.25) + k;
        g.strokeStyle = k === 0 ? 'rgba(255, 224, 178, 0.52)' : 'rgba(200, 116, 58, 0.28)';
        g.lineWidth = (1.6 - k * 0.35) * dpr;
        g.beginPath();
        g.ellipse(0, 0, ringR, ringR * 0.32, 0, startA, startA + Math.PI * 1.65);
        g.stroke();
      }

      // Pitch-black Event Horizon Shadow + Photon Ring
      g.fillStyle = '#030202';
      g.beginPath();
      g.arc(0, 0, radius, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(255, 224, 178, 0.72)';
      g.lineWidth = 1.1 * dpr;
      g.stroke();
      g.restore();
    }

    function draw() {
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;

      g.clearRect(0, 0, W, H);
      const m = Math.min(W, H);
      const cx = W * 0.5 + mx * 26 * dpr;
      const cy = H * 0.42 + my * 22 * dpr;

      /* SIDE COSMIC NEBULA CLOUDS */
      const nebLeft = g.createRadialGradient(W * 0.1 + mx * 18 * dpr, H * 0.32 + my * 14 * dpr, 0, W * 0.1, H * 0.32, m * 0.58);
      nebLeft.addColorStop(0, 'rgba(72, 102, 176, 0.14)');
      nebLeft.addColorStop(0.5, 'rgba(138, 76, 52, 0.06)');
      nebLeft.addColorStop(1, 'transparent');
      g.fillStyle = nebLeft;
      g.fillRect(0, 0, W, H);

      const nebRight = g.createRadialGradient(W * 0.88 - mx * 16 * dpr, H * 0.68 - my * 14 * dpr, 0, W * 0.88, H * 0.68, m * 0.62);
      nebRight.addColorStop(0, 'rgba(200, 116, 58, 0.15)');
      nebRight.addColorStop(0.45, 'rgba(92, 66, 134, 0.09)');
      nebRight.addColorStop(1, 'transparent');
      g.fillStyle = nebRight;
      g.fillRect(0, 0, W, H);

      /* GALACTIC CORE GLOW */
      const gl = g.createRadialGradient(cx, cy, 0, cx, cy, m * 0.5);
      gl.addColorStop(0, 'rgba(227, 172, 114, 0.22)');
      gl.addColorStop(0.4, 'rgba(200, 116, 58, 0.08)');
      gl.addColorStop(1, 'transparent');
      g.fillStyle = gl;
      g.fillRect(0, 0, W, H);

      /* DEEP BACKGROUND STARS */
      for (const s of stars) {
        g.globalAlpha = 0.24 + 0.6 * Math.abs(Math.sin(t * 0.85 + s.p));
        g.fillStyle = '#f1e9dc';
        g.fillRect(s.x + mx * s.s * 8 * dpr, s.y + my * s.s * 8 * dpr, s.s * dpr, s.s * dpr);
      }

      /* 2 DISTANT MINI BLACK HOLES (EVENT HORIZONS) ON OPPOSITE SIDES */
      drawMiniBlackHole(W * 0.12 + mx * 12 * dpr, H * 0.24 + my * 10 * dpr, Math.max(8, m * 0.015), -0.35);
      drawMiniBlackHole(W * 0.88 + mx * 15 * dpr, H * 0.76 + my * 12 * dpr, Math.max(10, m * 0.019), 0.28);

      /* ROTATING 3-ARM SPIRAL GALAXY */
      for (const p of arms) {
        const a = p.a + t * 0.055 * (1.25 - p.r * 1.55);
        const x = cx + Math.cos(a) * p.r * m * 1.55;
        const y = cy + Math.sin(a) * p.r * m * 0.58 * 1.55;
        g.globalAlpha = 0.28 + 0.65 * (1 - p.r * 1.5);
        g.fillStyle = p.h > 0.82 ? '#b6c8ff' : p.h > 0.4 ? '#e3ac72' : '#c8743a';
        const sz = (0.9 + p.z * 1.65) * dpr;
        g.fillRect(x, y, sz, sz);
      }

      /* INCREASED SHOOTING ASTEROIDS / METEORS */
      if (!galaxyPaused && asteroids.length < 5 && Math.random() < 0.032) {
        spawnAsteroid();
      }
      for (let i = asteroids.length - 1; i >= 0; i--) {
        const a = asteroids[i];
        a.x += a.vx;
        a.y += a.vy;
        a.life -= 0.016;
        if (a.life <= 0 || a.x < -100 || a.x > W + 100 || a.y > H + 100) {
          asteroids.splice(i, 1);
          continue;
        }
        const tailX = a.x - (a.vx / Math.hypot(a.vx, a.vy)) * a.len;
        const tailY = a.y - (a.vy / Math.hypot(a.vx, a.vy)) * a.len;
        const grad = g.createLinearGradient(a.x, a.y, tailX, tailY);
        grad.addColorStop(0, a.hue);
        grad.addColorStop(1, 'transparent');

        g.globalAlpha = Math.min(0.9, a.life * 1.1);
        g.strokeStyle = grad;
        g.lineWidth = a.thick;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(tailX, tailY);
        g.stroke();

        // Glowing asteroid head
        g.fillStyle = '#fff5e4';
        g.beginPath();
        g.arc(a.x, a.y, a.thick * 0.9, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    }

    function loop() {
      if (galaxyPaused || reducedMotion) return;
      t += 0.016;
      draw();
      requestAnimationFrame(loop);
    }

    galaxyLoopFn = loop;
    galaxyDrawFn = draw;

    window.addEventListener('pointermove', e => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
    window.addEventListener('resize', () => { build(); draw(); });

    build();
    draw();
    if (!galaxyPaused && !reducedMotion) loop();
  }

  function toggleGalaxy() {
    galaxyPaused = !galaxyPaused;
    localStorage.setItem('aftab_galaxy_paused', galaxyPaused ? '1' : '0');
    if (!galaxyPaused && galaxyLoopFn) galaxyLoopFn();
    else if (galaxyDrawFn) galaxyDrawFn();
    return !galaxyPaused; // returns true if now running
  }

  function isGalaxyRunning() {
    return !galaxyPaused;
  }

  /* ===============================================================
     3. 14-STYLE DETERMINISTIC COSMIC & PHILOSOPHY ART RENDERER
     =============================================================== */
  function paintCosmicArt(canvas, type, uniqueKey = '', highRes = false) {
    const w = canvas.width = highRes ? 800 : 480;
    const h = canvas.height = highRes ? 500 : 300;
    const ctx = canvas.getContext('2d');

    const seedStr = type + ':' + uniqueKey;
    let seed = 1337;
    for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) % 2147483647;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.72);
    bg.addColorStop(0, '#18110d');
    bg.addColorStop(1, '#040303');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Starfield
    for (let i = 0; i < 190; i++) {
      ctx.globalAlpha = 0.2 + rand() * 0.78;
      ctx.fillStyle = rand() > 0.72 ? '#b7ccff' : '#f4e7d4';
      const s = rand() * 1.9 + 0.4;
      ctx.fillRect(rand() * w, rand() * h, s, s);
    }
    ctx.globalAlpha = 1;

    const cx = w * 0.5, cy = h * 0.5;

    if (type === 'blackhole' || type === 'hawking') {
      const glow = ctx.createRadialGradient(cx, cy, w * 0.08, cx, cy, w * 0.36);
      glow.addColorStop(0, type === 'hawking' ? 'rgba(130, 195, 255, 0.65)' : 'rgba(255, 200, 128, 0.7)');
      glow.addColorStop(0.45, 'rgba(200, 116, 58, 0.28)');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18 + (rand() - 0.5) * 0.2);
      for (let r = w * 0.13; r < w * 0.38; r += 4.5) {
        ctx.strokeStyle = r < w * 0.2 ? 'rgba(255, 226, 178, 0.45)' : 'rgba(200, 116, 58, 0.2)';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * 0.22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = '#030202';
      ctx.beginPath();
      ctx.arc(cx, cy, w * 0.09, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 224, 176, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else if (type === 'deepfield') {
      for (let i = 0; i < 38; i++) {
        const gx = rand() * w, gy = rand() * h, gr = 4 + rand() * 20;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(rand() * Math.PI);
        const col = rand() > 0.5 ? 'rgba(227,172,114,0.58)' : 'rgba(155,190,255,0.52)';
        const gg = ctx.createRadialGradient(0, 0, 1, 0, 0, gr);
        gg.addColorStop(0, '#fff4e0');
        gg.addColorStop(0.42, col);
        gg.addColorStop(1, 'transparent');
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.ellipse(0, 0, gr, gr * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (type === 'nebula' || type === 'cmb') {
      const palette = type === 'cmb'
        ? ['rgba(80,145,235,0.32)', 'rgba(227,168,85,0.28)', 'rgba(210,85,55,0.24)']
        : ['rgba(200,116,58,0.3)', 'rgba(95,136,215,0.26)', 'rgba(227,172,114,0.22)'];
      for (let i = 0; i < 28; i++) {
        const nx = w * (0.12 + rand() * 0.76), ny = h * (0.12 + rand() * 0.76);
        const nr = w * (0.08 + rand() * 0.16);
        const ng = ctx.createRadialGradient(nx, ny, 4, nx, ny, nr);
        ng.addColorStop(0, palette[i % palette.length]);
        ng.addColorStop(1, 'transparent');
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.arc(nx, ny, nr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'earth') {
      const beam = ctx.createLinearGradient(w * 0.15, 0, w * 0.85, h);
      beam.addColorStop(0, 'transparent');
      beam.addColorStop(0.48, 'rgba(227, 172, 114, 0.16)');
      beam.addColorStop(1, 'transparent');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, w, h);

      const ex = w * 0.55, ey = h * 0.5;
      const halo = ctx.createRadialGradient(ex, ey, 3, ex, ey, w * 0.08);
      halo.addColorStop(0, '#9fd8ff');
      halo.addColorStop(0.3, 'rgba(85, 165, 255, 0.52)');
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(ex, ey, w * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dcf1ff';
      ctx.beginPath();
      ctx.arc(ex, ey, w * 0.013, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'pulsar') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.45);
      const beam = ctx.createLinearGradient(0, -h, 0, h);
      beam.addColorStop(0, 'transparent');
      beam.addColorStop(0.5, 'rgba(150, 210, 255, 0.85)');
      beam.addColorStop(1, 'transparent');
      ctx.fillStyle = beam;
      ctx.fillRect(-5, -h, 10, h * 2);
      ctx.restore();
      const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, w * 0.12);
      core.addColorStop(0, '#ffffff');
      core.addColorStop(0.3, '#88c8ff');
      core.addColorStop(1, 'transparent');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, w * 0.12, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'multiverse') {
      for (let i = 0; i < 14; i++) {
        const bx = w * (0.14 + rand() * 0.72), by = h * (0.18 + rand() * 0.64), br = 18 + rand() * 44;
        const bg2 = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.3, 2, bx, by, br);
        bg2.addColorStop(0, 'rgba(255, 235, 205, 0.32)');
        bg2.addColorStop(0.7, rand() > 0.5 ? 'rgba(200, 116, 58, 0.16)' : 'rgba(110, 165, 255, 0.16)');
        bg2.addColorStop(1, 'rgba(227, 172, 114, 0.42)');
        ctx.fillStyle = bg2;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'quantum' || type === 'waves') {
      const centers = type === 'quantum' ? [[w * 0.3, cy], [w * 0.7, cy]] : [[w * 0.36, cy], [w * 0.64, cy]];
      centers.forEach(([qx, qy], k) => {
        for (let r = 14; r < w * 0.32; r += 14) {
          ctx.strokeStyle = k === 0 ? 'rgba(227,172,114,0.3)' : 'rgba(130,185,255,0.3)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(qx, qy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = k === 0 ? '#e3ac72' : '#95c4ff';
        ctx.beginPath();
        ctx.arc(qx, qy, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (type === 'orbital') {
      for (let k = 0; k < 4; k++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((k * Math.PI) / 4);
        ctx.strokeStyle = k % 2 === 0 ? 'rgba(227,172,114,0.48)' : 'rgba(155,195,255,0.36)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, w * 0.28, h * 0.14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#f5d2a4';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'eclipse' || type === 'abyss') {
      const r = h * 0.28;
      const corona = ctx.createRadialGradient(cx, cy, r * 0.88, cx, cy, r * 1.9);
      corona.addColorStop(0, type === 'eclipse' ? 'rgba(243, 195, 130, 0.85)' : 'rgba(200, 116, 58, 0.45)');
      corona.addColorStop(0.35, 'rgba(200, 116, 58, 0.2)');
      corona.addColorStop(1, 'transparent');
      ctx.fillStyle = corona;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#050404';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'horizon' || type === 'cave' || type === 'tunnel') {
      // Dramatic mountain / portal / barrier light
      const sun = ctx.createRadialGradient(cx, h * 0.55, 4, cx, h * 0.55, w * 0.35);
      sun.addColorStop(0, 'rgba(245, 204, 145, 0.72)');
      sun.addColorStop(0.5, 'rgba(200, 116, 58, 0.22)');
      sun.addColorStop(1, 'transparent');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#090706';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w * 0.32, h * 0.48);
      ctx.lineTo(w * 0.52, h * 0.72);
      ctx.lineTo(w * 0.76, h * 0.42);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'prism') {
      // Consciousness / Alignment light prism
      ctx.strokeStyle = 'rgba(241, 233, 220, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, cy + 20);
      ctx.lineTo(cx - 25, cy);
      ctx.stroke();

      const rays = ['#f2c187', '#e08b55', '#9ec5ff', '#b89eff', '#8de0c6'];
      rays.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx + 25, cy);
        ctx.lineTo(w, cy - 60 + i * 32);
        ctx.stroke();
      });

      ctx.fillStyle = 'rgba(241, 233, 220, 0.08)';
      ctx.strokeStyle = 'rgba(227, 172, 114, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 64);
      ctx.lineTo(cx - 58, cy + 48);
      ctx.lineTo(cx + 58, cy + 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (type === 'neural' || type === 'cosmicweb') {
      const nodes = [];
      for (let i = 0; i < 46; i++) nodes.push({ x: 24 + rand() * (w - 48), y: 24 + rand() * (h - 48) });
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (d < w * 0.2) {
            ctx.strokeStyle = type === 'neural'
              ? `rgba(227,172,114,${(1 - d / (w * 0.2)) * 0.48})`
              : `rgba(145,175,255,${(1 - d / (w * 0.2)) * 0.44})`;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = type === 'neural' ? '#f2c187' : '#bfd4ff';
        ctx.beginPath();
        ctx.arc(n.x, n.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Entropy Arrow
      for (let i = 0; i < 200; i++) {
        const pr = i / 200;
        const x = w * 0.1 + pr * (w * 0.8);
        const spread = Math.pow(pr, 1.85) * (h * 0.4);
        const y = cy + (rand() - 0.5) * 2 * spread;
        ctx.fillStyle = pr < 0.42 ? '#e3ac72' : '#c8743a';
        ctx.globalAlpha = 0.88 - pr * 0.45;
        ctx.beginPath();
        ctx.arc(x, y, 2.5 - pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  return { playCosmicIntro, initGalaxy, toggleGalaxy, isGalaxyRunning, paintCosmicArt };
})();
