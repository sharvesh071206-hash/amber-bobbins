// Rich fantasy canvas rendering for Amber Bobbins (fossilized amber cavern style)
window.Renderer = (function () {
  // Deterministic floating amber dust motes
  const DUST_MOTES = Array.from({ length: 28 }, (_, i) => ({
    x: ((i * 197) % 920) + 20,
    y: ((i * 131) % 540) + 20,
    r: 1.2 + (i % 3) * 0.8,
    speed: 6 + (i % 5) * 2.5,
    phase: i * 0.9,
    isTurquoise: i % 6 === 0,
  }));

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
      const pulse = 1 + Math.sin(state.elapsed * 2.1 + hazard.pulsePhase) * 0.05;
      const r = hazard.radius * pulse;

      // Ambient warm orange aura
      const aura = ctx.createRadialGradient(hazard.x, hazard.y, r * 0.25, hazard.x, hazard.y, r * 1.65);
      aura.addColorStop(0, c.resinGlow);
      aura.addColorStop(1, "rgba(255, 160, 40, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(hazard.x, hazard.y, r * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // Fossilized amber body gradient
      const bodyGrad = ctx.createRadialGradient(
        hazard.x - r * 0.28,
        hazard.y - r * 0.28,
        r * 0.1,
        hazard.x,
        hazard.y,
        r
      );
      bodyGrad.addColorStop(0, "#ffcf6e");
      bodyGrad.addColorStop(0.45, c.resinCore);
      bodyGrad.addColorStop(1, c.resinDeep);

      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = c.resinEdge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hazard.x, hazard.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner trapped bubbles / inclusions
      ctx.fillStyle = "rgba(255, 240, 195, 0.32)";
      ctx.beginPath();
      ctx.arc(hazard.x + r * 0.22, hazard.y + r * 0.18, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hazard.x - r * 0.1, hazard.y + r * 0.34, r * 0.07, 0, Math.PI * 2);
      ctx.fill();

      // Glossy top highlight
      ctx.fillStyle = "rgba(255, 248, 224, 0.48)";
      ctx.beginPath();
      ctx.ellipse(hazard.x - r * 0.3, hazard.y - r * 0.3, r * 0.28, r * 0.14, -0.55, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawGears(ctx, state) {
    const c = window.CONFIG.COLORS;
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
    });
  }

  function drawSeamPatterns(ctx, state) {
    state.seamPatterns.forEach((seam) => {
      const from = findPeg(state, seam.fromPegId);
      const to = findPeg(state, seam.toPegId);
      if (!from || !to) return;

      const hex = getThreadHex(seam.color);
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
      } else {
        ctx.strokeStyle = hex;
        ctx.globalAlpha = 0.52;
        ctx.lineWidth = 3;
        ctx.setLineDash([9, 8]);
      }
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawActiveThreads(ctx, state) {
    state.threadReserves.activeThreads.forEach((seg) => {
      const from = findPeg(state, seg.fromPegId);
      const to = findPeg(state, seg.toPegId);
      if (!from || !to) return;
      const hex = getThreadHex(seg.color);

      ctx.save();
      ctx.strokeStyle = hex;
      ctx.shadowColor = hex;
      ctx.shadowBlur = 8;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.restore();
    });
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

  function drawPegs(ctx, state) {
    const c = window.CONFIG.COLORS;
    const r = window.CONFIG.PEG_RADIUS;

    state.pegs.forEach((peg) => {
      const isHovered = state.input.hoveredPegId === peg.id;
      ctx.save();

      // Subtle turquoise hover ring
      if (isHovered) {
        ctx.strokeStyle = c.pegRune;
        ctx.lineWidth = 2;
        ctx.shadowColor = c.pegRune;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(peg.x, peg.y, r + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.arc(peg.x, peg.y + 3, r, 0, Math.PI * 2);
      ctx.fill();

      // Brass peg cap
      const pegGrad = ctx.createRadialGradient(peg.x - 3, peg.y - 3, 1, peg.x, peg.y, r);
      pegGrad.addColorStop(0, isHovered ? c.pegHighlight : c.brassLight);
      pegGrad.addColorStop(1, c.brassDark);
      ctx.fillStyle = pegGrad;
      ctx.beginPath();
      ctx.arc(peg.x, peg.y, isHovered ? r + 2 : r, 0, Math.PI * 2);
      ctx.fill();

      // Center socket
      ctx.beginPath();
      ctx.arc(peg.x, peg.y, r * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = c.pegInner;
      ctx.fill();

      ctx.restore();
    });
  }

  function drawBobbins(ctx, state) {
    const c = window.CONFIG.COLORS;
    const r = window.CONFIG.BOBBIN_RADIUS;

    state.bobbins.forEach((bobbin) => {
      const ratio = bobbin.maxReserve > 0 ? Math.max(0, bobbin.reserve / bobbin.maxReserve) : 0;
      const isSelected = state.input.selectedBobbinId === bobbin.id;
      const hex = getThreadHex(bobbin.color);

      ctx.save();
      ctx.translate(bobbin.x, bobbin.y);

      // Selection aura
      if (isSelected) {
        ctx.strokeStyle = c.pegRune;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = c.pegRune;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.arc(0, 5, r, 0, Math.PI * 2);
      ctx.fill();

      // Ornate brass spool flange
      const rimGrad = ctx.createRadialGradient(-6, -6, 3, 0, 0, r);
      rimGrad.addColorStop(0, isSelected ? "#ffe8a3" : c.brassLight);
      rimGrad.addColorStop(0.7, c.brassMid);
      rimGrad.addColorStop(1, c.brassDark);
      ctx.fillStyle = rimGrad;
      ctx.strokeStyle = "#2b1708";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Recessed thread track
      ctx.strokeStyle = "rgba(25, 14, 6, 0.7)";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 0, r - 6, 0, Math.PI * 2);
      ctx.stroke();

      // Glowing thread reserve arc
      ctx.strokeStyle = hex;
      ctx.shadowColor = hex;
      ctx.shadowBlur = 8;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(0, 0, r - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Center core
      ctx.fillStyle = "#241308";
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = c.brassLight;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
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

  function render(ctx, state) {
    const { CANVAS_WIDTH, CANVAS_HEIGHT } = window.CONFIG;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawCavernBoard(ctx, CANVAS_WIDTH, CANVAS_HEIGHT, state.elapsed);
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

    // Draw seams
    state.seamPatterns.forEach((seam) => {
      const fromPeg = findPeg(state, seam.fromPegId);
      const toPeg = findPeg(state, seam.toPegId);
      if (!fromPeg || !toPeg) return;
      const a = toPreview(fromPeg);
      const b = toPreview(toPeg);
      const hex = getThreadHex(seam.color);

      previewCtx.save();
      previewCtx.strokeStyle = hex;
      previewCtx.lineWidth = seam.completed ? 3.5 : 2;
      if (!seam.completed) {
        previewCtx.globalAlpha = 0.5;
        previewCtx.setLineDash([4, 4]);
      } else {
        previewCtx.shadowColor = hex;
        previewCtx.shadowBlur = 6;
      }
      previewCtx.beginPath();
      previewCtx.moveTo(a.x, a.y);
      previewCtx.lineTo(b.x, b.y);
      previewCtx.stroke();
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
