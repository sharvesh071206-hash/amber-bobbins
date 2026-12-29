// Rich fantasy canvas rendering for Amber Bobbins (fossilized amber cavern style)
window.Renderer = (function () {
  // Deterministic floating amber dust motes & spores
  const DUST_MOTES = Array.from({ length: 38 }, (_, i) => ({
    x: ((i * 197) % 920) + 20,
    y: ((i * 131) % 540) + 20,
    r: 1.1 + (i % 3) * 0.85,
    speed: 5 + (i % 5) * 2.4,
    phase: i * 0.9,
    isTurquoise: i % 5 === 0,
  }));

  function drawCrystalCluster(ctx, x, y, scale, rotation, colorHex, glowRgba) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(scale, scale);

    // Soft ambient glow behind cluster
    const glow = ctx.createRadialGradient(0, -18, 2, 0, -18, 46);
    glow.addColorStop(0, glowRgba);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -18, 46, 0, Math.PI * 2);
    ctx.fill();

    const shards = [
      { dx: -12, h: 30, w: 9, a: -0.28 },
      { dx: 12, h: 26, w: 8, a: 0.3 },
      { dx: 0, h: 42, w: 12, a: 0.02 },
    ];
    shards.forEach((s) => {
      ctx.save();
      ctx.translate(s.dx, 0);
      ctx.rotate(s.a);
      ctx.beginPath();
      ctx.moveTo(-s.w / 2, 0);
      ctx.lineTo(-s.w * 0.38, -s.h * 0.76);
      ctx.lineTo(0, -s.h);
      ctx.lineTo(s.w * 0.38, -s.h * 0.76);
      ctx.lineTo(s.w / 2, 0);
      ctx.closePath();
      ctx.fillStyle = colorHex;
      ctx.globalAlpha = 0.62;
      ctx.fill();
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = "#fff1cc";
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Facet highlight
      ctx.beginPath();
      ctx.moveTo(0, -s.h);
      ctx.lineTo(-s.w * 0.32, -s.h * 0.74);
      ctx.lineTo(0, -s.h * 0.25);
      ctx.closePath();
      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      ctx.fill();
      ctx.restore();
    });

    ctx.restore();
  }

  function drawAmmoniteFossil(ctx, x, y, radius, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#c99b63";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const turns = 2.8;
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * turns * Math.PI * 2;
      const r = radius * t;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawFernFossil(ctx, x, y, length, angle, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#c79a62";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(length, 0);
    ctx.stroke();

    const pairs = 6;
    for (let i = 1; i <= pairs; i++) {
      const px = (i / (pairs + 0.5)) * length;
      const leaf = (1 - i / (pairs + 2)) * 12;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px + leaf * 0.6, -leaf);
      ctx.moveTo(px, 0);
      ctx.lineTo(px + leaf * 0.6, leaf);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRockFormations(ctx, width, height) {
    ctx.save();
    // Upper stalactites silhouette
    ctx.fillStyle = "rgba(18, 10, 5, 0.72)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const topPeaks = [
      [0, 38], [55, 22], [95, 58], [140, 20], [210, 44], [290, 18],
      [370, 36], [460, 14], [550, 40], [640, 18], [720, 46], [805, 22],
      [875, 56], [960, 30], [960, 0],
    ];
    topPeaks.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fill();

    // Lower stalagmites / cavern floor ridge
    ctx.fillStyle = "rgba(16, 9, 5, 0.78)";
    ctx.beginPath();
    ctx.moveTo(0, height);
    const bottomPeaks = [
      [0, height - 46], [68, height - 28], [130, height - 56], [210, height - 22],
      [300, height - 38], [405, height - 18], [520, height - 34], [635, height - 16],
      [740, height - 40], [835, height - 24], [910, height - 58], [960, height - 32],
      [960, height],
    ];
    bottomPeaks.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function getThreadHex(colorKey) {
    const c = window.CONFIG.COLORS;
    if (colorKey === "copper") return c.threadCopper;
    if (colorKey === "teal") return c.threadTeal;
    return c.threadGold;
  }

  function findPeg(state, pegId) {
    return state.pegs.find((p) => p.id === pegId) || null;
  }

  function drawCavernBoard(ctx, width, height, elapsed) {
    const c = window.CONFIG.COLORS;

    // Base dark brown rock
    ctx.fillStyle = c.rockBase;
    ctx.fillRect(0, 0, width, height);

    // Warm orange & subtle turquoise cavern lighting
    const topWarm = ctx.createRadialGradient(width * 0.22, height * 0.14, 30, width * 0.22, height * 0.14, width * 0.65);
    topWarm.addColorStop(0, c.warmGlow);
    topWarm.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = topWarm;
    ctx.fillRect(0, 0, width, height);

    const bottomTeal = ctx.createRadialGradient(width * 0.82, height * 0.88, 20, width * 0.82, height * 0.88, width * 0.5);
    bottomTeal.addColorStop(0, c.turquoiseGlow);
    bottomTeal.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = bottomTeal;
    ctx.fillRect(0, 0, width, height);

    // Subtle stratified rock bands
    ctx.fillStyle = c.rockStrata;
    for (let i = 0; i < 6; i++) {
      const y = 70 + i * 86;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(width * 0.3, y - 18, width * 0.65, y + 20, width, y - 6);
      ctx.lineTo(width, y + 18);
      ctx.bezierCurveTo(width * 0.65, y + 40, width * 0.3, y + 2, 0, y + 22);
      ctx.closePath();
      ctx.fill();
    }

    // Distant warm volumetric light shafts
    ctx.save();
    const shaftGrad = ctx.createLinearGradient(0, 0, 260, height);
    shaftGrad.addColorStop(0, "rgba(255, 194, 82, 0.08)");
    shaftGrad.addColorStop(1, "rgba(255, 194, 82, 0)");
    ctx.fillStyle = shaftGrad;
    ctx.beginPath();
    ctx.moveTo(140, 0);
    ctx.lineTo(290, 0);
    ctx.lineTo(520, height);
    ctx.lineTo(280, height);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(610, 0);
    ctx.lineTo(720, 0);
    ctx.lineTo(920, height);
    ctx.lineTo(740, height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Embedded fossils etched softly into the cavern rock
    drawAmmoniteFossil(ctx, 118, 290, 28, 0.22);
    drawAmmoniteFossil(ctx, 845, 145, 22, 0.18);
    drawFernFossil(ctx, 790, 485, 76, -0.35, 0.18);
    drawFernFossil(ctx, 90, 490, 68, -0.25, 0.16);

    // Layered rock silhouettes along top & bottom cavern edges
    drawRockFormations(ctx, width, height);

    // Glowing amber & turquoise crystal clusters framing the cavern edges
    drawCrystalCluster(ctx, 56, height - 26, 0.95, 0.16, "#f5a623", "rgba(245, 166, 35, 0.28)");
    drawCrystalCluster(ctx, width - 64, height - 22, 1.0, -0.18, "#4fd1c5", "rgba(79, 209, 197, 0.24)");
    drawCrystalCluster(ctx, 84, 34, 0.65, Math.PI - 0.2, "#f5a623", "rgba(245, 166, 35, 0.22)");
    drawCrystalCluster(ctx, width - 92, 28, 0.62, Math.PI + 0.22, "#4fd1c5", "rgba(79, 209, 197, 0.2)");

    // Etched loom grid
    ctx.strokeStyle = c.gridLine;
    ctx.lineWidth = 1;
    const step = 48;
    ctx.beginPath();
    for (let x = step; x < width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = step; y < height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Etched astrolabe / clockwork emblem in center stone
    ctx.save();
    ctx.translate(width * 0.5, height * 0.5);
    ctx.strokeStyle = "rgba(226, 181, 108, 0.08)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 175, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([6, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 215, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Decorative brass mechanical border frame
    ctx.strokeStyle = c.brassDark;
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, width - 20, height - 20);
    ctx.strokeStyle = "rgba(232, 190, 116, 0.28)";
    ctx.lineWidth = 1;
    ctx.strokeRect(16, 16, width - 32, height - 32);

    // Subtle corner filigree brackets
    const corners = [
      [16, 16, 1, 1],
      [width - 16, 16, -1, 1],
      [16, height - 16, 1, -1],
      [width - 16, height - 16, -1, -1],
    ];
    corners.forEach(([cx, cy, dx, dy]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(dx, dy);
      ctx.strokeStyle = c.brassLight;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 32);
      ctx.lineTo(0, 0);
      ctx.lineTo(32, 0);
      ctx.stroke();
      ctx.fillStyle = c.pegRune;
      ctx.beginPath();
      ctx.arc(10, 10, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Vignette depth shadow
    const vig = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.25, width * 0.5, height * 0.5, width * 0.68);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(8, 4, 2, 0.55)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);

    // Floating amber dust motes
    DUST_MOTES.forEach((m) => {
      const y = (m.y - elapsed * m.speed + height * 10) % height;
      const x = m.x + Math.sin(elapsed * 0.7 + m.phase) * 10;
      const alpha = 0.22 + 0.22 * Math.sin(elapsed * 1.8 + m.phase);
      ctx.fillStyle = m.isTurquoise
        ? `rgba(79, 209, 197, ${alpha})`
        : `rgba(255, 208, 102, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawResinHazards(ctx, state) {
    const c = window.CONFIG.COLORS;
    state.resinHazards.forEach((hazard) => {
      if (!hazard.active) return;
      const phase = hazard.phase || "hardened";
      const r = hazard.radius;

      // Idle or warning marked drop zone
      if (phase === "idle" || phase === "warning" || phase === "falling") {
        const isWarn = phase === "warning" || phase === "falling";
        const pulse = isWarn ? 1 + Math.sin(state.elapsed * 10) * 0.1 : 1;
        ctx.save();
        ctx.strokeStyle = isWarn ? "#ff7b5c" : "rgba(255, 196, 102, 0.35)";
        ctx.lineWidth = isWarn ? 2.4 : 1.5;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(hazard.x, hazard.y, r * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        if (phase === "warning") {
          drawLabelBadge(ctx, `⚠ ${hazard.id.toUpperCase()} DRIP`, hazard.x, hazard.y, "#ff7b5c");
        } else if (phase === "falling") {
          const dropY = hazard.y * (hazard.fallProgress || 0);
          ctx.save();
          ctx.fillStyle = "#ffcb6b";
          ctx.shadowColor = "#f5a623";
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.ellipse(hazard.x, dropY, 10, 15, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        return;
      }

      // Hardened temporary resin obstacle
      const pulse = 1 + Math.sin(state.elapsed * 2.1 + hazard.pulsePhase) * 0.04;
      const hr = r * pulse;

      // Ambient warm orange aura
      const aura = ctx.createRadialGradient(hazard.x, hazard.y, hr * 0.25, hazard.x, hazard.y, hr * 1.65);
      aura.addColorStop(0, c.resinGlow);
      aura.addColorStop(1, "rgba(255, 160, 40, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(hazard.x, hazard.y, hr * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // Fossilized amber body gradient
      const bodyGrad = ctx.createRadialGradient(
        hazard.x - hr * 0.28,
        hazard.y - hr * 0.28,
        hr * 0.1,
        hazard.x,
        hazard.y,
        hr
      );
      bodyGrad.addColorStop(0, "#ffcf6e");
      bodyGrad.addColorStop(0.45, c.resinCore);
      bodyGrad.addColorStop(1, c.resinDeep);

      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = c.resinEdge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hazard.x, hazard.y, hr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner trapped bubbles / inclusions
      ctx.fillStyle = "rgba(255, 240, 195, 0.32)";
      ctx.beginPath();
      ctx.arc(hazard.x + hr * 0.22, hazard.y + hr * 0.18, hr * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hazard.x - hr * 0.1, hazard.y + hr * 0.34, hr * 0.07, 0, Math.PI * 2);
      ctx.fill();

      // Glossy top highlight
      ctx.fillStyle = "rgba(255, 248, 224, 0.48)";
      ctx.beginPath();
      ctx.ellipse(hazard.x - hr * 0.3, hazard.y - hr * 0.3, hr * 0.28, hr * 0.14, -0.55, 0, Math.PI * 2);
      ctx.fill();

      if (hazard.id) {
        const secs = hazard.phaseTimer ? ` ${Math.ceil(hazard.phaseTimer)}s` : "";
        drawLabelBadge(ctx, `${hazard.id.toUpperCase()} • RESIN${secs}`, hazard.x, hazard.y + hr + 12, c.resinEdge);
      }
    });
  }

  function drawGearCouplings(ctx, state) {
    if (!state.gears || state.gears.length < 2) return;
    ctx.save();
    for (let i = 0; i < state.gears.length - 1; i++) {
      const a = state.gears[i];
      const b = state.gears[i + 1];
      ctx.strokeStyle = "rgba(228, 185, 108, 0.42)";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Show transferred direction & strength at midpoint
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const ratio = (Math.abs(b.speed) / Math.max(0.1, Math.abs(a.speed))).toFixed(2);
      const dir = b.speed >= 0 ? "↻ CW" : "↺ CCW";
      drawLabelBadge(ctx, `TRANSFER ${ratio}x ${dir}`, mx, my - 14, "#4fd1c5");
    }
    ctx.restore();
  }

  function drawGears(ctx, state) {
    const c = window.CONFIG.COLORS;
    drawGearCouplings(ctx, state);
    state.gears.forEach((gear) => {
      const outerR = gear.radius;
      const innerR = gear.radius - 9;
      const teeth = gear.teeth;

      ctx.save();
      ctx.translate(gear.x, gear.y);

      // Soft drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.arc(0, 5, outerR * 0.96, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(gear.angle);

      // Outer toothed wheel
      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const a0 = (i / teeth) * Math.PI * 2;
        const a1 = ((i + 0.28) / teeth) * Math.PI * 2;
        const a2 = ((i + 0.52) / teeth) * Math.PI * 2;
        const a3 = ((i + 0.8) / teeth) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
        ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
        ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
      }
      ctx.closePath();

      const metalGrad = ctx.createRadialGradient(-outerR * 0.25, -outerR * 0.25, 4, 0, 0, outerR);
      metalGrad.addColorStop(0, c.gearBevel);
      metalGrad.addColorStop(0.7, c.gearFill);
      metalGrad.addColorStop(1, c.brassDark);
      ctx.fillStyle = metalGrad;
      ctx.fill();
      ctx.strokeStyle = c.gearStroke;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Recessed inner spokes
      const spokeCount = 4;
      ctx.strokeStyle = c.gearHub;
      ctx.lineWidth = Math.max(4, innerR * 0.16);
      for (let s = 0; s < spokeCount; s++) {
        const a = (s / spokeCount) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * innerR * 0.45, Math.sin(a) * innerR * 0.45);
        ctx.lineTo(Math.cos(a) * innerR * 0.78, Math.sin(a) * innerR * 0.78);
        ctx.stroke();
      }

      // Rivets
      ctx.fillStyle = c.gearStroke;
      for (let s = 0; s < spokeCount; s++) {
        const a = ((s + 0.5) / spokeCount) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * innerR * 0.66, Math.sin(a) * innerR * 0.66, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Inner hub & turquoise jewel core
      ctx.beginPath();
      ctx.arc(0, 0, innerR * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = c.gearHub;
      ctx.fill();
      ctx.strokeStyle = c.gearStroke;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, Math.max(4, innerR * 0.16), 0, Math.PI * 2);
      ctx.fillStyle = c.gearGem;
      ctx.shadowColor = c.gearGem;
      ctx.shadowBlur = 8;
      ctx.fill();

      ctx.restore();

      if (gear.id) {
        const dirIcon = gear.speed >= 0 ? "↻" : "↺";
        const strength = Math.abs(gear.speed).toFixed(1);
        drawLabelBadge(ctx, `${gear.id.toUpperCase()} • ${dirIcon} ${strength}x`, gear.x, gear.y + outerR + 12, c.gearStroke);
      }
    });
  }

  function drawSeamPatterns(ctx, state) {
    const nextIdx = state.seamPatterns.findIndex((s) => !s.completed);
    state.seamPatterns.forEach((seam, idx) => {
      const from = findPeg(state, seam.fromPegId);
      const to = findPeg(state, seam.toPegId);
      if (!from || !to) return;

      const hex = getThreadHex(seam.color);
      const isNext = idx === nextIdx;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);

      if (seam.completed) {
        ctx.strokeStyle = hex;
        ctx.shadowColor = hex;
        ctx.shadowBlur = 10;
        ctx.lineWidth = 5;
        ctx.setLineDash([]);
      } else if (isNext) {
        const pulse = 0.72 + Math.sin(state.elapsed * 5) * 0.25;
        ctx.strokeStyle = hex;
        ctx.globalAlpha = pulse;
        ctx.shadowColor = hex;
        ctx.shadowBlur = 12;
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 7]);
      } else {
        ctx.strokeStyle = hex;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 8]);
      }
      ctx.stroke();
      ctx.restore();

      // Step order badge at midpoint
      const midX = (from.x + to.x) / 2;
      const midY = (from.y + to.y) / 2;
      const badgeBorder = seam.completed ? "#4fd1c5" : isNext ? "#ffd97d" : "rgba(226, 181, 108, 0.3)";
      const badgeText = seam.completed ? `${idx + 1} ✓` : isNext ? `${idx + 1} NEXT` : String(idx + 1);
      drawLabelBadge(ctx, badgeText, midX, midY, badgeBorder);
    });
  }

  function drawActiveThreads(ctx, state) {
    state.threadReserves.activeThreads.forEach((seg) => {
      const from = findPeg(state, seg.fromPegId);
      const to = findPeg(state, seg.toPegId);
      if (!from || !to) return;
      const hex = getThreadHex(seg.color);
      const p = typeof seg.progress === "number" ? seg.progress : 1;
      const ex = from.x + (to.x - from.x) * p;
      const ey = from.y + (to.y - from.y) * p;

      ctx.save();
      ctx.strokeStyle = hex;
      ctx.shadowColor = hex;
      ctx.shadowBlur = 11;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Animated glowing winding knot traveling along the thread
      if (p < 1) {
        ctx.fillStyle = "#fff7d6";
        ctx.shadowColor = hex;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(ex, ey, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function drawFeedback(ctx, state) {
    const fb = state.feedback;
    if (!fb) return;

    // Brief incorrect-connection red/orange flash line
    if (fb.errorLine) {
      const el = fb.errorLine;
      ctx.save();
      ctx.strokeStyle = "#ff6b4a";
      ctx.shadowColor = "#ff6b4a";
      ctx.shadowBlur = 14;
      ctx.globalAlpha = Math.max(0, el.timer / 0.45);
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(el.x1, el.y1);
      ctx.lineTo(el.x2, el.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Gentle expanding light pulses for completed seams & hardening resin
    (fb.pulses || []).forEach((p) => {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.strokeStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 3 * a + 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // Success spark burst
    fb.sparks.forEach((sp) => {
      const a = Math.max(0, sp.life / sp.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = sp.color;
      ctx.shadowColor = sp.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 3 * a + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Floating status toast inside canvas
    if (fb.timer > 0 && fb.message) {
      const alpha = Math.min(1, fb.timer * 2.2);
      const isErr = fb.type === "error";
      const border = isErr ? "#ff6b4a" : "#4fd1c5";
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = "700 13px Inter, Segoe UI, sans-serif";
      const w = ctx.measureText(fb.message).width + 28;
      const h = 30;
      const x = window.CONFIG.CANVAS_WIDTH / 2 - w / 2;
      const y = 26;
      ctx.fillStyle = isErr ? "rgba(62, 18, 12, 0.92)" : "rgba(14, 42, 39, 0.92)";
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isErr ? "#ffd0c4" : "#e6fffc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(fb.message, window.CONFIG.CANVAS_WIDTH / 2, y + h / 2 + 0.5);
      ctx.restore();
    }
  }

  function drawDragPreview(ctx, state) {
    const selectedId = state.input.selectedBobbinId;
    if (!selectedId) return;
    const bobbin = state.bobbins.find((b) => b.id === selectedId);
    if (!bobbin) return;
    const hex = getThreadHex(bobbin.color);

    ctx.save();
    ctx.strokeStyle = hex;
    ctx.shadowColor = hex;
    ctx.shadowBlur = 8;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(bobbin.x, bobbin.y);
    ctx.lineTo(state.input.pointerX, state.input.pointerY);
    ctx.stroke();
    ctx.restore();
  }

  function drawLabelBadge(ctx, text, x, y, borderHex) {
    ctx.save();
    ctx.font = "700 10px Inter, Segoe UI, sans-serif";
    const padX = 6;
    const textW = ctx.measureText(text).width;
    const w = textW + padX * 2;
    const h = 16;

    ctx.fillStyle = "rgba(18, 10, 5, 0.88)";
    ctx.strokeStyle = borderHex || "rgba(226, 181, 108, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f8ecd4";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawPegs(ctx, state) {
    const c = window.CONFIG.COLORS;
    const r = window.CONFIG.PEG_RADIUS + 2;

    state.pegs.forEach((peg, idx) => {
      const isHovered = state.input.hoveredPegId === peg.id;
      const pulse = isHovered ? 1 + Math.sin(state.elapsed * 7) * 0.08 : 1;
      ctx.save();

      // Subtle turquoise hover halo
      if (isHovered) {
        ctx.strokeStyle = c.pegRune;
        ctx.lineWidth = 2.2;
        ctx.shadowColor = c.pegRune;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(peg.x, peg.y, (r + 7) * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
      ctx.beginPath();
      ctx.arc(peg.x, peg.y + 3, r, 0, Math.PI * 2);
      ctx.fill();

      // Metallic outer bevel rim
      const pegGrad = ctx.createRadialGradient(peg.x - 4, peg.y - 4, 1, peg.x, peg.y, r);
      pegGrad.addColorStop(0, isHovered ? c.pegHighlight : c.brassLight);
      pegGrad.addColorStop(0.65, c.brassMid);
      pegGrad.addColorStop(1, c.brassDark);
      ctx.fillStyle = pegGrad;
      ctx.strokeStyle = isHovered ? c.pegRune : "#2b1708";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(peg.x, peg.y, isHovered ? r + 2 : r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Visible winding thread groove ring
      ctx.strokeStyle = "rgba(32, 18, 8, 0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(peg.x, peg.y, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();

      // Glowing center core
      ctx.beginPath();
      ctx.arc(peg.x, peg.y, r * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = isHovered ? c.pegRune : "#ffbe55";
      ctx.shadowColor = isHovered ? c.pegRune : "#ffaa33";
      ctx.shadowBlur = isHovered ? 10 : 6;
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.restore();

      // Peg number & label badge
      const label = (peg.id || `p${idx + 1}`).toUpperCase();
      drawLabelBadge(ctx, label, peg.x, peg.y + r + 13, isHovered ? c.pegRune : null);
    });
  }

  function drawBobbins(ctx, state) {
    const c = window.CONFIG.COLORS;
    const r = window.CONFIG.BOBBIN_RADIUS;

    state.bobbins.forEach((bobbin, idx) => {
      const ratio = bobbin.maxReserve > 0 ? Math.max(0, bobbin.reserve / bobbin.maxReserve) : 0;
      const isSelected = state.input && state.input.selectedBobbinId === bobbin.id;
      const isHovered = state.input && state.input.hoveredBobbinId === bobbin.id;
      const hex = getThreadHex(bobbin.color);

      ctx.save();
      ctx.translate(bobbin.x, bobbin.y);

      // Hover or selection aura
      if (isSelected || isHovered) {
        const ringColor = isSelected ? c.pegRune : "#ffd97d";
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = isSelected ? 2.8 : 2;
        ctx.shadowColor = ringColor;
        ctx.shadowBlur = isSelected ? 14 : 10;
        ctx.beginPath();
        ctx.arc(0, 0, r + (isSelected ? 7 : 5), 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
      ctx.beginPath();
      ctx.arc(0, 5, r, 0, Math.PI * 2);
      ctx.fill();

      // Metallic brass spool flange
      const rimGrad = ctx.createRadialGradient(-6, -6, 3, 0, 0, r);
      rimGrad.addColorStop(0, isSelected || isHovered ? "#fff0b5" : c.brassLight);
      rimGrad.addColorStop(0.68, c.brassMid);
      rimGrad.addColorStop(1, c.brassDark);
      ctx.fillStyle = rimGrad;
      ctx.strokeStyle = "#2b1708";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Recessed thread groove tracks
      ctx.strokeStyle = "rgba(25, 14, 6, 0.78)";
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.arc(0, 0, r - 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(226, 181, 108, 0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, r - 9.5, 0, Math.PI * 2);
      ctx.stroke();

      // Glowing thread reserve arc
      ctx.strokeStyle = hex;
      ctx.shadowColor = hex;
      ctx.shadowBlur = 9;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(0, 0, r - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Glowing amber resin center core
      const coreGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, 7);
      coreGrad.addColorStop(0, "#fff2bd");
      coreGrad.addColorStop(0.55, hex);
      coreGrad.addColorStop(1, "#4a2508");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = c.brassLight;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.restore();

      // Clear number & label badge for interactive bobbins
      if (bobbin.id) {
        const num = bobbin.id.toUpperCase();
        const tag = `${num} • ${bobbin.color.toUpperCase()}`;
        drawLabelBadge(ctx, tag, bobbin.x, bobbin.y - r - 12, isSelected ? c.pegRune : hex);
      }
    });
  }

  function drawTitleShowcase(ctx, state) {
    const t = state.elapsed;
    const width = window.CONFIG.CANVAS_WIDTH;
    const height = window.CONFIG.CANVAS_HEIGHT;

    // Sweeping glowing amber & turquoise threads across the cavern backdrop
    const leftX = 130 + Math.sin(t * 0.9) * 18;
    const leftY = height * 0.5 + Math.cos(t * 1.1) * 32;
    const rightX = width - 130 + Math.cos(t * 0.8) * 18;
    const rightY = height * 0.5 + Math.sin(t * 1.0) * 32;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineWidth = 4;
    ctx.strokeStyle = window.CONFIG.COLORS.threadGold;
    ctx.shadowColor = window.CONFIG.COLORS.threadGold;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(leftX, leftY);
    ctx.bezierCurveTo(
      width * 0.35,
      height * 0.22 + Math.sin(t * 1.3) * 28,
      width * 0.65,
      height * 0.78 - Math.sin(t * 1.3) * 28,
      rightX,
      rightY
    );
    ctx.stroke();

    ctx.strokeStyle = window.CONFIG.COLORS.threadTeal;
    ctx.shadowColor = window.CONFIG.COLORS.threadTeal;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(leftX, leftY);
    ctx.bezierCurveTo(
      width * 0.38,
      height * 0.75 + Math.cos(t * 1.2) * 22,
      width * 0.62,
      height * 0.25 - Math.cos(t * 1.2) * 22,
      rightX,
      rightY
    );
    ctx.stroke();
    ctx.restore();

    // Two floating animated amber bobbins flanking the title card
    const showcaseBobbins = [
      { x: leftX, y: leftY, color: "gold", reserve: 0.88, maxReserve: 1 },
      { x: rightX, y: rightY, color: "teal", reserve: 0.76, maxReserve: 1 },
    ];
    drawBobbins(ctx, { bobbins: showcaseBobbins, input: { selectedBobbinId: null } });
  }

  function drawTutorialBeacon(ctx, state) {
    if (!state.tutorial || !state.tutorial.active || state.level.current !== 1 || state.mode !== "playing") return;
    const step = state.tutorial.step;
    let target = null;
    if (step === 0) target = state.pegs.find((p) => p.id === "p1");
    else if (step === 1) target = state.bobbins.find((b) => b.id === "b1");
    else if (step === 2) target = state.pegs.find((p) => p.id === "p2");
    if (!target) return;

    const pulse = 1 + Math.sin(state.elapsed * 5.2) * 0.14;
    const baseR = step === 1 ? window.CONFIG.BOBBIN_RADIUS + 10 : window.CONFIG.PEG_RADIUS + 12;
    ctx.save();
    ctx.strokeStyle = "#ffd97d";
    ctx.shadowColor = "#f5a623";
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(target.x, target.y, baseR * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawPuzzleRings(ctx, state) {
    const activeLevel = window.LEVELS[state.level.current - 1];
    if (!activeLevel || !activeLevel.rings) return;
    activeLevel.rings.forEach((ring) => {
      const hex = getThreadHex(ring.color);
      ctx.save();
      ctx.translate(ring.x, ring.y);

      // Soft colored ring aura
      const aura = ctx.createRadialGradient(0, 0, ring.radius * 0.65, 0, 0, ring.radius + 18);
      aura.addColorStop(0, "rgba(0,0,0,0)");
      aura.addColorStop(0.75, `${hex}22`);
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, ring.radius + 18, 0, Math.PI * 2);
      ctx.fill();

      // Engraved outer & inner ring tracks
      ctx.strokeStyle = hex;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([12, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, ring.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, ring.radius - 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Ring identity label at the bottom
      drawLabelBadge(ctx, ring.label.toUpperCase(), ring.x, ring.y + ring.radius + 14, hex);
    });
  }

  function render(ctx, state) {
    const { CANVAS_WIDTH, CANVAS_HEIGHT } = window.CONFIG;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawCavernBoard(ctx, CANVAS_WIDTH, CANVAS_HEIGHT, state.elapsed);
    drawPuzzleRings(ctx, state);
    drawResinHazards(ctx, state);
    drawGears(ctx, state);
    if (state.mode === "title") {
      drawTitleShowcase(ctx, state);
      return;
    }
    drawSeamPatterns(ctx, state);
    drawActiveThreads(ctx, state);
    drawDragPreview(ctx, state);
    drawPegs(ctx, state);
    drawBobbins(ctx, state);
    drawTutorialBeacon(ctx, state);
    drawFeedback(ctx, state);
  }

  function renderPatternPreview(previewCtx, state) {
    if (!previewCtx) return;
    const w = previewCtx.canvas.width;
    const h = previewCtx.canvas.height;
    const scaleX = (w - 28) / window.CONFIG.CANVAS_WIDTH;
    const scaleY = (h - 24) / window.CONFIG.CANVAS_HEIGHT;

    previewCtx.clearRect(0, 0, w, h);
    previewCtx.fillStyle = "#191008";
    previewCtx.fillRect(0, 0, w, h);

    const toPreview = (peg) => ({
      x: 14 + peg.x * scaleX,
      y: 12 + peg.y * scaleY,
    });

    // Draw seams with next-step highlight
    const nextIdx = state.seamPatterns.findIndex((s) => !s.completed);
    state.seamPatterns.forEach((seam, idx) => {
      const fromPeg = findPeg(state, seam.fromPegId);
      const toPeg = findPeg(state, seam.toPegId);
      if (!fromPeg || !toPeg) return;
      const a = toPreview(fromPeg);
      const b = toPreview(toPeg);
      const hex = getThreadHex(seam.color);
      const isNext = idx === nextIdx;

      previewCtx.save();
      previewCtx.strokeStyle = hex;
      previewCtx.lineWidth = seam.completed ? 3.5 : isNext ? 3 : 1.8;
      if (seam.completed) {
        previewCtx.shadowColor = hex;
        previewCtx.shadowBlur = 6;
      } else if (isNext) {
        previewCtx.shadowColor = hex;
        previewCtx.shadowBlur = 8;
        previewCtx.setLineDash([4, 3]);
      } else {
        previewCtx.globalAlpha = 0.35;
        previewCtx.setLineDash([4, 4]);
      }
      previewCtx.beginPath();
      previewCtx.moveTo(a.x, a.y);
      previewCtx.lineTo(b.x, b.y);
      previewCtx.stroke();
      previewCtx.restore();

      // Tiny order number at midpoint
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      previewCtx.save();
      previewCtx.fillStyle = seam.completed ? "#4fd1c5" : isNext ? "#ffd97d" : "#2b1b10";
      previewCtx.beginPath();
      previewCtx.arc(mx, my, 6.5, 0, Math.PI * 2);
      previewCtx.fill();
      previewCtx.fillStyle = seam.completed || isNext ? "#1a1008" : "#c9ad8a";
      previewCtx.font = "700 8px Inter, sans-serif";
      previewCtx.textAlign = "center";
      previewCtx.textBaseline = "middle";
      previewCtx.fillText(String(idx + 1), mx, my + 0.5);
      previewCtx.restore();
    });

    // Draw mini pegs
    state.pegs.forEach((peg) => {
      const p = toPreview(peg);
      previewCtx.fillStyle = "#e8be74";
      previewCtx.beginPath();
      previewCtx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      previewCtx.fill();
    });
  }

  return { render, renderPatternPreview };
})();
