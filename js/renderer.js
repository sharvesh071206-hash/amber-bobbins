// Canvas rendering routines for Amber Bobbins
window.Renderer = (function () {
  function getThreadHex(colorKey) {
    const c = window.CONFIG.COLORS;
    if (colorKey === "copper") return c.threadCopper;
    if (colorKey === "teal") return c.threadTeal;
    return c.threadGold;
  }

  function findPeg(state, pegId) {
    return state.pegs.find((p) => p.id === pegId) || null;
  }

  function drawBoard(ctx, width, height) {
    const c = window.CONFIG.COLORS;
    ctx.fillStyle = c.boardBg;
    ctx.fillRect(0, 0, width, height);

    // Subtle workbench grain / vignette
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      60,
      width * 0.5,
      height * 0.5,
      width * 0.65
    );
    grad.addColorStop(0, "rgba(245, 166, 35, 0.08)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0.42)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Cutting mat grid lines
    ctx.strokeStyle = c.gridLine;
    ctx.lineWidth = 1;
    const step = 40;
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

    // Inner border
    ctx.strokeStyle = c.boardEdge;
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, width - 20, height - 20);
  }

  function drawResinHazards(ctx, state) {
    const c = window.CONFIG.COLORS;
    state.resinHazards.forEach((hazard) => {
      if (!hazard.active) return;
      const pulse = 1 + Math.sin(state.elapsed * 2.2 + hazard.pulsePhase) * 0.06;
      const r = hazard.radius * pulse;

      // Outer amber glow
      const glow = ctx.createRadialGradient(
        hazard.x,
        hazard.y,
        r * 0.2,
        hazard.x,
        hazard.y,
        r * 1.45
      );
      glow.addColorStop(0, c.resinCore);
      glow.addColorStop(0.65, c.resinGlow);
      glow.addColorStop(1, "rgba(255, 184, 64, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(hazard.x, hazard.y, r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Sticky blob body
      ctx.fillStyle = c.resinCore;
      ctx.strokeStyle = c.resinEdge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hazard.x, hazard.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Specular highlight
      ctx.fillStyle = "rgba(255, 240, 200, 0.35)";
      ctx.beginPath();
      ctx.ellipse(hazard.x - r * 0.28, hazard.y - r * 0.3, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2);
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
      ctx.rotate(gear.angle);

      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const a0 = (i / teeth) * Math.PI * 2;
        const a1 = ((i + 0.3) / teeth) * Math.PI * 2;
        const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
        const a3 = ((i + 0.8) / teeth) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
        ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
        ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
      }
      ctx.closePath();
      ctx.fillStyle = c.gearFill;
      ctx.fill();
      ctx.strokeStyle = c.gearStroke;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Inner hub
      ctx.beginPath();
      ctx.arc(0, 0, innerR * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = c.gearHub;
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    });
  }

  function drawSeamPatterns(ctx, state) {
    state.seamPatterns.forEach((seam) => {
      const from = findPeg(state, seam.fromPegId);
      const to = findPeg(state, seam.toPegId);
      if (!from || !to) return;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);

      if (seam.completed) {
        ctx.strokeStyle = getThreadHex(seam.color);
        ctx.lineWidth = 5;
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = getThreadHex(seam.color);
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 8]);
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

      ctx.save();
      ctx.strokeStyle = getThreadHex(seg.color);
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

    ctx.save();
    ctx.strokeStyle = getThreadHex(bobbin.color);
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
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
      ctx.beginPath();
      ctx.arc(peg.x, peg.y, isHovered ? r + 3 : r, 0, Math.PI * 2);
      ctx.fillStyle = isHovered ? c.pegHighlight : c.pegOuter;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(peg.x, peg.y, r * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = c.pegInner;
      ctx.fill();
      ctx.restore();
    });
  }

  function drawBobbins(ctx, state) {
    const r = window.CONFIG.BOBBIN_RADIUS;

    state.bobbins.forEach((bobbin) => {
      const ratio = bobbin.maxReserve > 0 ? Math.max(0, bobbin.reserve / bobbin.maxReserve) : 0;
      const isSelected = state.input.selectedBobbinId === bobbin.id;

      ctx.save();
      ctx.translate(bobbin.x, bobbin.y);

      // Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.beginPath();
      ctx.arc(0, 4, r, 0, Math.PI * 2);
      ctx.fill();

      // Wooden spool rim
      ctx.fillStyle = isSelected ? "#ffd890" : "#b88246";
      ctx.strokeStyle = "#3a220e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Thread reserve arc
      ctx.strokeStyle = getThreadHex(bobbin.color);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, r - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();

      // Center hole
      ctx.fillStyle = "#2b190c";
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });
  }

  function render(ctx, state) {
    const { CANVAS_WIDTH, CANVAS_HEIGHT } = window.CONFIG;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawBoard(ctx, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawResinHazards(ctx, state);
    drawSeamPatterns(ctx, state);
    drawActiveThreads(ctx, state);
    drawGears(ctx, state);
    drawDragPreview(ctx, state);
    drawPegs(ctx, state);
    drawBobbins(ctx, state);
  }

  return { render };
})();
