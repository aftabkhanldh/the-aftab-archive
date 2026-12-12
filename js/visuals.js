/* =====================================================================
   THE AFTAB ARCHIVE — CINEMATIC COSMIC VISUAL ENGINE
   1) 5.6s Big Bang Star Blast -> Extended Glowing Earth Zoom-Out Intro
   2) Live Deep Universe: Drifting Warm Nebulae + Spiral Galaxy + Orbiting
      Cosmic Dust + Faint Orbital Arcs + Mini Black Holes + Battery Mode
   3) 16-Style Deterministic High-Res Art Renderer for 100 Visual Artifacts
   ===================================================================== */
window.ArchiveVisuals = (() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let galaxyPaused = false;
  let galaxyLoopFn = null;
  let galaxyDrawFn = null;
  let activeIntroCleanup = null;

  /* ===============================================================
     1. IMAX-GRADE 5-ACT COSMIC INTRO:
        Singularity Compression -> Big Bang Supernova & Warp ->
        Procedural Earth Zoom-In & Horizon -> Title Climax -> Velvet Exit
     =============================================================== */
  function playCosmicIntro(forceReplay = false) {
    const overlay = document.getElementById('introOverlay');
    const canvas = document.getElementById('introCanvas');
    const copy = document.getElementById('introCopy');
    const skipBtn = document.getElementById('introSkip');
    if (!overlay || !canvas) return;

    if (activeIntroCleanup) {
      activeIntroCleanup();
      activeIntroCleanup = null;
    }

    if (reducedMotion && !forceReplay) {
      overlay.classList.add('done');
      return;
    }

    if (!forceReplay && sessionStorage.getItem('aftab_intro_seen')) {
      overlay.classList.add('done');
      return;
    }

    // Reset overlay & CSS animations cleanly for fresh start / replay
    overlay.classList.remove('done', 'exiting');
    if (copy) {
      copy.classList.remove('show');
      void copy.offsetWidth;
    }

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let W = 0, H = 0, cx = 0, cy = 0;

    function sizeCanvas() {
      W = canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      H = canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      cx = W * 0.5;
      cy = H * 0.5;
    }
    sizeCanvas();

    // Act 1 inward gravitational filaments
    const filaments = [];
    for (let i = 0; i < 54; i++) {
      filaments.push({
        angle: (i / 54) * Math.PI * 2 + (Math.random() - 0.5) * 0.2,
        dist: (0.24 + Math.random() * 0.42),
        spin: 1.8 + Math.random() * 2.2,
        thick: (0.8 + Math.random() * 1.4) * dpr,
        warm: i % 3 !== 0
      });
    }

    // Act 2 Supernova sparks
    const sparks = [];
    for (let i = 0; i < 420; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.pow(Math.random(), 1.65) * 16.5;
      const hPick = Math.random();
      sparks.push({
        angle,
        speed,
        dist: 0,
        size: (0.9 + Math.random() * 2.5) * dpr,
        color: hPick > 0.8 ? '#a8cbff' : hPick > 0.4 ? '#f5cc8b' : hPick > 0.15 ? '#d97a3a' : '#fff5e0',
        alpha: 0.5 + Math.random() * 0.5
      });
    }

    // Act 2-4 3D Warp & Deep-Space Stars
    const warpStars = [];
    for (let i = 0; i < 240; i++) {
      const x = (Math.random() - 0.5) * 2.2;
      const y = (Math.random() - 0.5) * 2.2;
      const z = Math.random() * 1100 + 80;
      warpStars.push({
        x,
        y,
        z,
        pz: z,
        twinkle: Math.random() * Math.PI * 2,
        warm: Math.random() > 0.65
      });
    }

    // Act 3-4 Rising golden micro-sparks & horizon dust
    const motes = [];
    for (let i = 0; i < 52; i++) {
      motes.push({
        x: Math.random(),
        y: 0.25 + Math.random() * 0.75,
        vy: 0.018 + Math.random() * 0.032,
        vx: (Math.random() - 0.5) * 0.012,
        size: (0.9 + Math.random() * 1.8) * dpr,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Act 3 Dark-side city-light clusters (normalized disk coordinates)
    const cityLights = [
      [0.34, 0.22], [0.41, 0.15], [0.46, 0.27], [0.28, 0.36],
      [0.52, 0.08], [0.58, 0.18], [0.38, 0.44], [0.22, 0.28],
      [0.62, -0.02], [0.48, -0.14], [0.31, -0.06], [0.55, 0.32]
    ];

    let rafId = 0;
    let finished = false;
    let reducedTimer = 0;
    let titleShown = false;
    let exitingStarted = false;

    function finish() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(rafId);
      clearTimeout(reducedTimer);
      window.removeEventListener('resize', sizeCanvas);
      window.removeEventListener('keydown', onKey);
      sessionStorage.setItem('aftab_intro_seen', '1');
      overlay.classList.remove('exiting');
      overlay.classList.add('done');
      activeIntroCleanup = null;
    }

    function onKey(e) {
      if (e.key === 'Escape') finish();
    }

    activeIntroCleanup = () => {
      finished = true;
      cancelAnimationFrame(rafId);
      clearTimeout(reducedTimer);
      window.removeEventListener('resize', sizeCanvas);
      window.removeEventListener('keydown', onKey);
    };

    if (skipBtn) skipBtn.onclick = finish;
    window.addEventListener('resize', sizeCanvas);
    window.addEventListener('keydown', onKey);

    function drawProceduralEarth(ex, ey, earthR, tSec, alpha) {
      if (earthR < 1 || alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      // 1. Faint orbital light arc framing Earth
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(-0.22);
      ctx.strokeStyle = 'rgba(245, 204, 139, 0.22)';
      ctx.lineWidth = 1.2 * dpr;
      ctx.beginPath();
      ctx.ellipse(0, 0, earthR * 1.48, earthR * 0.44, 0, Math.PI * 0.92, Math.PI * 2.08);
      ctx.stroke();
      ctx.restore();

      // 2. Luminous Fresnel cyan-blue & warm golden atmospheric rim glow
      const atmo = ctx.createRadialGradient(ex, ey, earthR * 0.86, ex, ey, earthR * 1.92);
      atmo.addColorStop(0, 'rgba(135, 206, 255, 0.68)');
      atmo.addColorStop(0.26, 'rgba(68, 148, 232, 0.34)');
      atmo.addColorStop(0.58, 'rgba(243, 199, 142, 0.14)');
      atmo.addColorStop(1, 'transparent');
      ctx.fillStyle = atmo;
      ctx.beginPath();
      ctx.arc(ex, ey, earthR * 1.92, 0, Math.PI * 2);
      ctx.fill();

      // 3. Sunrise solar flare hugging upper-left limb
      const sunX = ex - earthR * 0.68;
      const sunY = ey - earthR * 0.62;
      const flare = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, earthR * 0.95);
      flare.addColorStop(0, 'rgba(255, 246, 224, 0.85)');
      flare.addColorStop(0.28, 'rgba(245, 204, 139, 0.38)');
      flare.addColorStop(1, 'transparent');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(sunX, sunY, earthR * 0.95, 0, Math.PI * 2);
      ctx.fill();

      // 4. Deep sapphire-midnight ocean sphere
      const ocean = ctx.createRadialGradient(
        ex - earthR * 0.38,
        ey - earthR * 0.34,
        earthR * 0.06,
        ex,
        ey,
        earthR
      );
      ocean.addColorStop(0, '#7dc8ff');
      ocean.addColorStop(0.28, '#266eb8');
      ocean.addColorStop(0.66, '#0b254a');
      ocean.addColorStop(1, '#02060f');
      ctx.fillStyle = ocean;
      ctx.beginPath();
      ctx.arc(ex, ey, earthR, 0, Math.PI * 2);
      ctx.fill();

      // 5. Clipped interior: rotating continents, clouds, terminator & city lights
      ctx.save();
      ctx.beginPath();
      ctx.arc(ex, ey, earthR, 0, Math.PI * 2);
      ctx.clip();

      const rot = (tSec - 2.6) * earthR * 0.08;

      // Stylized soft layered continents
      ctx.fillStyle = 'rgba(116, 196, 152, 0.34)';
      ctx.beginPath();
      ctx.ellipse(ex - earthR * 0.25 + rot, ey - earthR * 0.14, earthR * 0.38, earthR * 0.19, 0.32, 0, Math.PI * 2);
      ctx.ellipse(ex + earthR * 0.24 + rot * 0.85, ey + earthR * 0.16, earthR * 0.3, earthR * 0.16, -0.28, 0, Math.PI * 2);
      ctx.ellipse(ex - earthR * 0.62 + rot * 0.9, ey + earthR * 0.22, earthR * 0.22, earthR * 0.14, 0.18, 0, Math.PI * 2);
      ctx.fill();

      // Warm arid landmass highlight
      ctx.fillStyle = 'rgba(218, 184, 128, 0.18)';
      ctx.beginPath();
      ctx.ellipse(ex - earthR * 0.16 + rot, ey - earthR * 0.12, earthR * 0.18, earthR * 0.09, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Translucent drifting cloud wisps
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.ellipse(ex - earthR * 0.08 + rot * 1.25, ey - earthR * 0.38, earthR * 0.48, earthR * 0.085, 0.12, 0, Math.PI * 2);
      ctx.ellipse(ex + earthR * 0.14 + rot * 1.1, ey + earthR * 0.06, earthR * 0.42, earthR * 0.07, -0.08, 0, Math.PI * 2);
      ctx.ellipse(ex - earthR * 0.28 + rot * 1.3, ey + earthR * 0.36, earthR * 0.34, earthR * 0.065, 0.18, 0, Math.PI * 2);
      ctx.fill();

      // Day/Night shadow terminator across lower-right hemisphere
      const term = ctx.createLinearGradient(
        ex - earthR * 0.6,
        ey - earthR * 0.5,
        ex + earthR * 0.72,
        ey + earthR * 0.65
      );
      term.addColorStop(0, 'rgba(0, 0, 0, 0)');
      term.addColorStop(0.52, 'rgba(3, 6, 16, 0.25)');
      term.addColorStop(0.76, 'rgba(2, 4, 12, 0.78)');
      term.addColorStop(1, 'rgba(1, 2, 7, 0.94)');
      ctx.fillStyle = term;
      ctx.fillRect(ex - earthR, ey - earthR, earthR * 2, earthR * 2);

      // Twinkling golden city-light clusters on night side
      for (let i = 0; i < cityLights.length; i++) {
        const [lx, ly] = cityLights[i];
        const px = ex + lx * earthR + rot * 0.25;
        const py = ey + ly * earthR;
        const tw = 0.45 + 0.55 * Math.sin(tSec * 3.2 + i * 1.7);
        ctx.fillStyle = `rgba(255, 212, 130, ${0.72 * tw})`;
        const cSz = Math.max(1, earthR * 0.015);
        ctx.beginPath();
        ctx.arc(px, py, cSz, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp inner Fresnel horizon arc
      const rim = ctx.createRadialGradient(ex, ey, earthR * 0.84, ex, ey, earthR);
      rim.addColorStop(0, 'transparent');
      rim.addColorStop(0.72, 'rgba(120, 200, 255, 0.16)');
      rim.addColorStop(1, 'rgba(210, 238, 255, 0.72)');
      ctx.fillStyle = rim;
      ctx.fillRect(ex - earthR, ey - earthR, earthR * 2, earthR * 2);

      ctx.restore();
      ctx.restore();
    }

    // Reduced-motion calm static version
    if (reducedMotion) {
      ctx.fillStyle = '#040202';
      ctx.fillRect(0, 0, W, H);
      for (const s of warpStars) {
        const sx = cx + s.x * W * 0.45;
        const sy = cy + s.y * H * 0.45;
        ctx.fillStyle = s.warm ? 'rgba(243, 199, 142, 0.6)' : 'rgba(241, 233, 220, 0.55)';
        ctx.fillRect(sx, sy, 1.4 * dpr, 1.4 * dpr);
      }
      drawProceduralEarth(cx, H * 0.72, Math.min(W, H) * 0.28, 4.5, 0.95);
      if (copy) copy.classList.add('show');
      reducedTimer = setTimeout(() => {
        overlay.classList.add('exiting');
        reducedTimer = setTimeout(finish, 800);
      }, 2400);
      return;
    }

    const start = performance.now();

    function render(now) {
      if (finished) return;
      const t = Math.max(0, (now - start) / 1000);
      const minDim = Math.min(W, H);

      ctx.fillStyle = '#040202';
      ctx.fillRect(0, 0, W, H);

      /* ACT 1 (0.0s - 1.1s): SINGULARITY COMPRESSION */
      if (t < 1.1) {
        const p = t / 1.1;
        const easeIn = p * p;

        // Contracting spacetime lensing rings
        for (let k = 0; k < 3; k++) {
          const ringP = Math.max(0, 1 - p * (0.85 + k * 0.15));
          const ringR = Math.max(2, minDim * (0.34 - k * 0.08) * ringP);
          ctx.strokeStyle = k === 0
            ? `rgba(245, 204, 139, ${0.22 + easeIn * 0.45})`
            : `rgba(158, 197, 255, ${0.14 + easeIn * 0.25})`;
          ctx.lineWidth = (1.1 + easeIn * 1.4) * dpr;
          ctx.beginPath();
          ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Violent inward-spiraling energy filaments
        for (const f of filaments) {
          const pull = Math.max(0.02, 1 - Math.pow(p, 1.35));
          const ang = f.angle + p * f.spin;
          const rOuter = minDim * f.dist * pull;
          const rInner = Math.max(2, rOuter * 0.58);
          ctx.strokeStyle = f.warm
            ? `rgba(243, 199, 142, ${0.25 + p * 0.6})`
            : `rgba(148, 188, 255, ${0.18 + p * 0.45})`;
          ctx.lineWidth = f.thick;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * rOuter, cy + Math.sin(ang) * rOuter);
          ctx.lineTo(cx + Math.cos(ang + 0.18) * rInner, cy + Math.sin(ang + 0.18) * rInner);
          ctx.stroke();
        }

        // Incandescent pulsing singularity core
        const pulse = 1 + Math.sin(p * Math.PI * 5) * 0.22;
        const coreR = Math.max(2, (5 + easeIn * 24) * pulse * dpr);
        const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 9);
        cg.addColorStop(0, '#fffcf2');
        cg.addColorStop(0.18, 'rgba(245, 204, 139, 0.95)');
        cg.addColorStop(0.45, 'rgba(200, 116, 58, 0.42)');
        cg.addColorStop(1, 'transparent');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 9, 0, Math.PI * 2);
        ctx.fill();
      }

      /* ACT 2 (1.1s+): BIG BANG SUPERNOVA BLAST, SHOCKWAVES & 3D WARP */
      if (t >= 1.1) {
        const bt = t - 1.1;

        // Warm golden-amber & midnight-indigo nebula clouds fading in gently
        if (t >= 1.65) {
          const nebAlpha = Math.min(1, (t - 1.65) / 1.8);
          const neb1 = ctx.createRadialGradient(W * 0.22, H * 0.34, 0, W * 0.22, H * 0.34, minDim * 0.72);
          neb1.addColorStop(0, `rgba(200, 116, 58, ${0.16 * nebAlpha})`);
          neb1.addColorStop(0.5, `rgba(130, 68, 42, ${0.08 * nebAlpha})`);
          neb1.addColorStop(1, 'transparent');
          ctx.fillStyle = neb1;
          ctx.fillRect(0, 0, W, H);

          const neb2 = ctx.createRadialGradient(W * 0.82, H * 0.62, 0, W * 0.82, H * 0.62, minDim * 0.75);
          neb2.addColorStop(0, `rgba(74, 88, 165, ${0.15 * nebAlpha})`);
          neb2.addColorStop(0.5, `rgba(92, 62, 132, ${0.08 * nebAlpha})`);
          neb2.addColorStop(1, 'transparent');
          ctx.fillStyle = neb2;
          ctx.fillRect(0, 0, W, H);
        }

        // 3D Warp-speed starfield (hyperspace streaks -> decelerating into calm stars)
        const warpSpeed = bt < 1.5
          ? 24
          : Math.max(0.75, 24 * Math.exp(-(bt - 1.5) * 1.45));
        const streakMix = Math.min(1, Math.max(0, (warpSpeed - 1.5) / 16));

        for (const s of warpStars) {
          s.pz = s.z;
          s.z -= warpSpeed;
          if (s.z <= 12) {
            s.z = 1100;
            s.pz = 1100;
          }
          const fov = minDim * 0.42;
          const sx = cx + (s.x / s.z) * fov * 2.1;
          const sy = cy + (s.y / s.z) * fov * 2.1;
          const px = cx + (s.x / s.pz) * fov * 2.1;
          const py = cy + (s.y / s.pz) * fov * 2.1;
          const depthAlpha = Math.min(1, (1 - s.z / 1100) * 1.15);
          const tw = 0.65 + 0.35 * Math.sin(t * 2.4 + s.twinkle);

          if (streakMix > 0.08) {
            ctx.strokeStyle = s.warm
              ? `rgba(245, 204, 139, ${depthAlpha * 0.85})`
              : `rgba(225, 236, 255, ${depthAlpha * 0.85})`;
            ctx.lineWidth = Math.max(0.8, (1 - s.z / 1100) * 2.4) * dpr;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(sx, sy);
            ctx.stroke();
          } else {
            const sz = Math.max(0.9, (1 - s.z / 1100) * 2.5) * dpr;
            ctx.fillStyle = s.warm
              ? `rgba(243, 199, 142, ${depthAlpha * tw})`
              : `rgba(241, 233, 220, ${depthAlpha * tw})`;
            ctx.fillRect(sx, sy, sz, sz);
          }
        }

        // Core supernova flash
        const flashAlpha = Math.max(0, 1 - bt * 1.35);
        if (flashAlpha > 0) {
          const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.78);
          fg.addColorStop(0, `rgba(255, 249, 235, ${flashAlpha})`);
          fg.addColorStop(0.28, `rgba(245, 204, 139, ${flashAlpha * 0.72})`);
          fg.addColorStop(0.62, `rgba(200, 116, 58, ${flashAlpha * 0.25})`);
          fg.addColorStop(1, 'transparent');
          ctx.fillStyle = fg;
          ctx.fillRect(0, 0, W, H);
        }

        // Dramatic horizontal anamorphic cinematic lens-flare streak
        const flareAlpha = Math.max(0, 0.92 - bt * 0.65);
        if (flareAlpha > 0) {
          const lg = ctx.createLinearGradient(0, cy, W, cy);
          lg.addColorStop(0, 'transparent');
          lg.addColorStop(0.25, `rgba(245, 204, 139, ${flareAlpha * 0.35})`);
          lg.addColorStop(0.5, `rgba(255, 248, 232, ${flareAlpha})`);
          lg.addColorStop(0.75, `rgba(170, 210, 255, ${flareAlpha * 0.35})`);
          lg.addColorStop(1, 'transparent');
          ctx.fillStyle = lg;
          ctx.fillRect(0, cy - 2.2 * dpr, W, 4.4 * dpr);
        }

        // 3 volumetric plasma shockwave rings
        const ringColors = [
          'rgba(255, 234, 190,',
          'rgba(218, 128, 62,',
          'rgba(138, 116, 210,'
        ];
        for (let ring = 0; ring < 3; ring++) {
          const rAge = bt - ring * 0.18;
          if (rAge <= 0) continue;
          const ringR = Math.max(1, rAge * Math.max(W, H) * 0.56);
          const ringAlpha = Math.max(0, 0.76 - rAge * 0.34);
          if (ringAlpha > 0) {
            ctx.strokeStyle = `${ringColors[ring]} ${ringAlpha})`;
            ctx.lineWidth = Math.max(0.8, (3.6 - ring * 0.9) * dpr);
            ctx.beginPath();
            ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // 420 incandescent star-blast sparks
        if (bt < 3.6) {
          for (const sp of sparks) {
            sp.dist += sp.speed * dpr * Math.max(0.14, 1.32 - bt * 0.3);
            const sx = cx + Math.cos(sp.angle) * sp.dist;
            const sy = cy + Math.sin(sp.angle) * sp.dist;
            ctx.globalAlpha = Math.max(0, sp.alpha * (1 - bt * 0.28));
            ctx.fillStyle = sp.color;
            ctx.fillRect(sx, sy, sp.size, sp.size);
          }
          ctx.globalAlpha = 1;
        }
      }

      /* ACT 3 & 4 (2.6s - 7.2s): PROCEDURAL EARTH ZOOM-IN, HORIZON & LIVING FRAME */
      if (t >= 2.6) {
        const et = t - 2.6;
        const zoomProgress = Math.min(1, et / 2.6);
        const easeOut = 1 - Math.pow(1 - zoomProgress, 3);
        const earthScale = 0.07 + 0.93 * easeOut;

        // Glide smoothly from center down to lower horizon so title commands the sky above
        const targetY = H * (window.innerWidth < 640 ? 0.72 : 0.74);
        const earthY = cy + (targetY - cy) * easeOut;
        const baseRadius = Math.min(W * 0.44, H * 0.34);
        const earthR = Math.max(2, baseRadius * earthScale);
        const earthAlpha = Math.min(1, et * 1.15);

        drawProceduralEarth(cx, earthY, earthR, t, earthAlpha);

        // Rising golden micro-sparks around title & Earth horizon
        for (const m of motes) {
          m.y -= m.vy * 0.016;
          m.x += m.vx * 0.016;
          if (m.y < 0.05) {
            m.y = 0.96;
            m.x = Math.random();
          }
          const mx = m.x * W;
          const my = m.y * H;
          const ma = Math.min(0.65, et * 0.35) * (0.45 + 0.55 * Math.sin(t * 2.2 + m.phase));
          ctx.fillStyle = `rgba(245, 204, 139, ${ma})`;
          ctx.beginPath();
          ctx.arc(mx, my, m.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      /* ACT 4 TRIGGER: LUXURY TITLE REVEAL */
      if (t >= 3.85 && !titleShown) {
        titleShown = true;
        if (copy) copy.classList.add('show');
      }

      /* ACT 5 (7.2s - 8.0s): VELVET ZOOM-THROUGH EXIT */
      if (t >= 7.2 && !exitingStarted) {
        exitingStarted = true;
        overlay.classList.add('exiting');
      }

      if (t < 8.0) {
        rafId = requestAnimationFrame(render);
      } else {
        finish();
      }
    }

    rafId = requestAnimationFrame(render);
  }

  /* ===============================================================
     2. LIVE DEEP UNIVERSE: DRIFTING WARM NEBULAE + SPIRAL GALAXY
        + ORBITING COSMIC DUST + FAINT ORBITAL ARC + BATTERY TOGGLE
     =============================================================== */
  function initGalaxy() {
    const c = document.getElementById('sky');
    if (!c) return;
    const g = c.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    let W, H, arms = [], stars = [], dust = [], asteroids = [];
    let mx = 0, my = 0, tx = 0, ty = 0, t = 0;
    let rafId = 0;

    galaxyPaused = localStorage.getItem('aftab_galaxy_paused') === '1';

    function build() {
      W = c.width = Math.floor(window.innerWidth * dpr);
      H = c.height = Math.floor(window.innerHeight * dpr);
      const count = window.innerWidth < 720 ? 580 : 1150;
      arms = [];
      stars = [];
      dust = [];
      for (let i = 0; i < count; i++) {
        const r = Math.pow(Math.random(), 0.72) * 0.54;
        const arm = i % 3;
        const angle = r * 9.2 + arm * ((Math.PI * 2) / 3) + (Math.random() - 0.5) * 0.58;
        arms.push({ r, a: angle, z: Math.random(), h: Math.random() });
      }
      for (let i = 0; i < 190; i++) {
        stars.push({
          x: Math.random() * W,
          y: Math.random() * H,
          p: Math.random() * Math.PI * 2,
          s: Math.random() * 1.45 + 0.35
        });
      }
      // Subtle orbiting / drifting cosmic dust motes with depth parallax
      const dustCount = window.innerWidth < 720 ? 34 : 60;
      for (let i = 0; i < dustCount; i++) {
        dust.push({
          r: 0.12 + Math.random() * 0.48,
          a: Math.random() * Math.PI * 2,
          spd: (0.014 + Math.random() * 0.025) * (Math.random() > 0.2 ? 1 : -1),
          size: (0.8 + Math.random() * 1.8) * dpr,
          depth: 0.5 + Math.random() * 1.3,
          alpha: 0.14 + Math.random() * 0.28,
          warm: Math.random() > 0.32
        });
      }
    }

    function spawnAsteroid() {
      const fromRight = Math.random() > 0.55;
      const speed = (5.2 + Math.random() * 5.8) * dpr;
      const angle = fromRight ? (Math.PI * 0.72 + Math.random() * 0.22) : (Math.PI * 0.12 + Math.random() * 0.22);
      asteroids.push({
        x: fromRight ? W * (0.45 + Math.random() * 0.6) : Math.random() * W * 0.7,
        y: Math.random() * H * 0.52,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: (26 + Math.random() * 40) * dpr,
        thick: (1.0 + Math.random() * 1.2) * dpr,
        life: 1,
        hue: Math.random() > 0.35 ? '#f3c78e' : '#b7d4ff'
      });
    }

    function drawMiniBlackHole(bx, by, radius, rotOffset) {
      g.save();
      g.translate(bx, by);
      const aura = g.createRadialGradient(0, 0, radius * 0.9, 0, 0, radius * 3.8);
      aura.addColorStop(0, 'rgba(232, 168, 102, 0.32)');
      aura.addColorStop(0.45, 'rgba(200, 116, 58, 0.12)');
      aura.addColorStop(1, 'transparent');
      g.fillStyle = aura;
      g.beginPath();
      g.arc(0, 0, radius * 3.8, 0, Math.PI * 2);
      g.fill();

      g.rotate(rotOffset);
      for (let k = 0; k < 3; k++) {
        const ringR = radius * (1.7 + k * 0.42);
        const startA = t * (0.7 + k * 0.25) + k;
        g.strokeStyle = k === 0 ? 'rgba(255, 224, 178, 0.48)' : 'rgba(200, 116, 58, 0.24)';
        g.lineWidth = (1.5 - k * 0.35) * dpr;
        g.beginPath();
        g.ellipse(0, 0, ringR, ringR * 0.32, 0, startA, startA + Math.PI * 1.65);
        g.stroke();
      }

      g.fillStyle = '#030202';
      g.beginPath();
      g.arc(0, 0, radius, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(255, 224, 178, 0.68)';
      g.lineWidth = 1.05 * dpr;
      g.stroke();
      g.restore();
    }

    function draw() {
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;

      g.clearRect(0, 0, W, H);
      const m = Math.min(W, H);
      const cx = W * 0.5 + mx * 24 * dpr;
      const cy = H * 0.42 + my * 20 * dpr;

      /* SLOW-MOVING TRANSLUCENT COSMIC NEBULA CLOUDS */
      const drift1X = Math.sin(t * 0.14) * W * 0.045;
      const drift1Y = Math.cos(t * 0.11) * H * 0.035;
      const nebWarm = g.createRadialGradient(
        W * 0.16 + drift1X + mx * 16 * dpr,
        H * 0.30 + drift1Y + my * 12 * dpr,
        0,
        W * 0.16 + drift1X,
        H * 0.30 + drift1Y,
        m * 0.66
      );
      nebWarm.addColorStop(0, 'rgba(200, 116, 58, 0.12)');
      nebWarm.addColorStop(0.45, 'rgba(138, 76, 52, 0.065)');
      nebWarm.addColorStop(1, 'transparent');
      g.fillStyle = nebWarm;
      g.fillRect(0, 0, W, H);

      const drift2X = Math.cos(t * 0.12) * W * 0.04;
      const drift2Y = Math.sin(t * 0.15) * H * 0.04;
      const nebPlum = g.createRadialGradient(
        W * 0.84 + drift2X - mx * 16 * dpr,
        H * 0.66 + drift2Y - my * 12 * dpr,
        0,
        W * 0.84 + drift2X,
        H * 0.66 + drift2Y,
        m * 0.68
      );
      nebPlum.addColorStop(0, 'rgba(92, 66, 134, 0.11)');
      nebPlum.addColorStop(0.48, 'rgba(72, 102, 176, 0.06)');
      nebPlum.addColorStop(1, 'transparent');
      g.fillStyle = nebPlum;
      g.fillRect(0, 0, W, H);

      const nebAmber = g.createRadialGradient(
        W * 0.52 - drift1X * 0.6,
        H * 0.78 + drift2Y * 0.5,
        0,
        W * 0.52 - drift1X * 0.6,
        H * 0.78 + drift2Y * 0.5,
        m * 0.52
      );
      nebAmber.addColorStop(0, 'rgba(243, 199, 142, 0.08)');
      nebAmber.addColorStop(0.55, 'rgba(155, 88, 42, 0.04)');
      nebAmber.addColorStop(1, 'transparent');
      g.fillStyle = nebAmber;
      g.fillRect(0, 0, W, H);

      /* GALACTIC CORE GLOW */
      const gl = g.createRadialGradient(cx, cy, 0, cx, cy, m * 0.52);
      gl.addColorStop(0, 'rgba(243, 199, 142, 0.18)');
      gl.addColorStop(0.42, 'rgba(200, 116, 58, 0.07)');
      gl.addColorStop(1, 'transparent');
      g.fillStyle = gl;
      g.fillRect(0, 0, W, H);

      /* FAINT CELESTIAL ORBITAL RING ARCS */
      g.save();
      g.translate(cx, cy);
      g.rotate(-0.18);
      g.strokeStyle = 'rgba(243, 199, 142, 0.065)';
      g.lineWidth = 1 * dpr;
      g.beginPath();
      g.ellipse(0, 0, m * 0.56, m * 0.21, 0, t * 0.05, t * 0.05 + Math.PI * 1.42);
      g.stroke();
      g.strokeStyle = 'rgba(158, 197, 255, 0.045)';
      g.beginPath();
      g.ellipse(0, 0, m * 0.72, m * 0.27, 0.14, -t * 0.035, -t * 0.035 + Math.PI * 1.15);
      g.stroke();
      g.restore();

      /* DEEP BACKGROUND STARS */
      for (const s of stars) {
        g.globalAlpha = 0.22 + 0.58 * Math.abs(Math.sin(t * 0.85 + s.p));
        g.fillStyle = '#f1e9dc';
        g.fillRect(s.x + mx * s.s * 8 * dpr, s.y + my * s.s * 8 * dpr, s.s * dpr, s.s * dpr);
      }

      /* 2 DISTANT MINI BLACK HOLES (EVENT HORIZONS) ON OPPOSITE SIDES */
      drawMiniBlackHole(W * 0.12 + mx * 12 * dpr, H * 0.24 + my * 10 * dpr, Math.max(8, m * 0.014), -0.35);
      drawMiniBlackHole(W * 0.88 + mx * 15 * dpr, H * 0.76 + my * 12 * dpr, Math.max(10, m * 0.018), 0.28);

      /* ROTATING 3-ARM SPIRAL GALAXY */
      for (const p of arms) {
        const a = p.a + t * 0.05 * (1.25 - p.r * 1.55);
        const x = cx + Math.cos(a) * p.r * m * 1.55;
        const y = cy + Math.sin(a) * p.r * m * 0.58 * 1.55;
        g.globalAlpha = 0.26 + 0.62 * (1 - p.r * 1.5);
        g.fillStyle = p.h > 0.82 ? '#b6c8ff' : p.h > 0.4 ? '#f3c78e' : '#c8743a';
        const sz = (0.9 + p.z * 1.6) * dpr;
        g.fillRect(x, y, sz, sz);
      }

      /* ORBITING / DRIFTING COSMIC DUST PARTICLES */
      for (const d of dust) {
        const a = d.a + t * d.spd;
        const x = cx + Math.cos(a) * d.r * m * 1.35 + mx * d.depth * 20 * dpr;
        const y = cy + Math.sin(a) * d.r * m * 0.65 + my * d.depth * 16 * dpr;
        g.globalAlpha = d.alpha * (0.65 + 0.35 * Math.sin(t * 1.4 + d.a));
        g.fillStyle = d.warm ? '#f3c78e' : '#b7c9f2';
        g.beginPath();
        g.arc(x, y, d.size, 0, Math.PI * 2);
        g.fill();
      }

      /* RARE DELICATE SHOOTING STARS / METEORS */
      if (!galaxyPaused && !document.hidden && asteroids.length < 3 && Math.random() < 0.016) {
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

        g.globalAlpha = Math.min(0.82, a.life);
        g.strokeStyle = grad;
        g.lineWidth = a.thick;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(tailX, tailY);
        g.stroke();

        g.fillStyle = '#fff5e4';
        g.beginPath();
        g.arc(a.x, a.y, a.thick * 0.85, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    }

    function loop() {
      if (galaxyPaused || reducedMotion || document.hidden) {
        rafId = 0;
        return;
      }
      t += 0.016;
      draw();
      rafId = requestAnimationFrame(loop);
    }

    galaxyLoopFn = () => {
      if (!rafId && !galaxyPaused && !reducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(loop);
      }
    };
    galaxyDrawFn = draw;

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!galaxyPaused && !reducedMotion) {
        galaxyLoopFn();
      }
    });

    window.addEventListener('pointermove', e => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
    window.addEventListener('resize', () => { build(); draw(); });

    build();
    draw();
    if (!galaxyPaused && !reducedMotion && !document.hidden) loop();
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
    } else if (type === 'dna') {
      // Double helix of evolution & biological code
      const steps = 38;
      const amp = h * 0.24;
      const phase = rand() * Math.PI;
      for (let i = 0; i < steps; i++) {
        const p = i / (steps - 1);
        const x = w * 0.14 + p * (w * 0.72);
        const y1 = cy + Math.sin(p * Math.PI * 3.2 + phase) * amp;
        const y2 = cy + Math.sin(p * Math.PI * 3.2 + phase + Math.PI) * amp;
        ctx.strokeStyle = 'rgba(243, 199, 142, 0.28)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y1);
        ctx.lineTo(x, y2);
        ctx.stroke();

        ctx.fillStyle = i % 2 === 0 ? '#f3c78e' : '#9ec5ff';
        ctx.beginPath();
        ctx.arc(x, y1, 3.2, 0, Math.PI * 2);
        ctx.arc(x, y2, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'clock') {
      // Relativistic spacetime rings & arrow of time
      for (let k = 0; k < 4; k++) {
        const rr = h * (0.14 + k * 0.075);
        ctx.strokeStyle = k % 2 === 0 ? 'rgba(243, 199, 142, 0.45)' : 'rgba(200, 116, 58, 0.28)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, k * 0.6, k * 0.6 + Math.PI * 1.55);
        ctx.stroke();
      }
      const ang = rand() * Math.PI * 2;
      ctx.strokeStyle = '#f3c78e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * h * 0.28, cy + Math.sin(ang) * h * 0.28);
      ctx.stroke();
      ctx.fillStyle = '#fff2dc';
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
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
