// Main game loop, level loading, input handling, and HUD updates for Amber Bobbins
(function () {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const hudLevel = document.getElementById("hud-level");
  const hudScore = document.getElementById("hud-score");
  const hudProgress = document.getElementById("hud-progress");
  const hudThread = document.getElementById("hud-thread");

  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayText = document.getElementById("overlay-text");
  const overlayBtn = document.getElementById("overlay-btn");
  const btnPause = document.getElementById("btn-pause");
  const btnReset = document.getElementById("btn-reset");

  let state = window.createInitialState();
  let lastTime = 0;

  function loadLevel(levelIndex) {
    const def = window.LEVELS[levelIndex];
    if (!def) return;

    state.bobbins = def.bobbins.map((b) => ({ ...b }));
    state.pegs = def.pegs.map((p) => ({ ...p }));
    state.seamPatterns = def.seamPatterns.map((s) => ({ ...s, completed: false }));
    state.gears = def.gears.map((g) => ({ ...g }));
    state.resinHazards = def.resinHazards.map((r) => ({ ...r }));

    const byColor = {};
    let total = 0;
    Object.entries(def.threadReserves).forEach(([color, amount]) => {
      byColor[color] = { remaining: amount, max: amount };
      total += amount;
    });

    state.threadReserves = {
      total,
      maxTotal: total,
      byColor,
      activeThreads: [],
    };

    state.level.current = def.id;
    state.level.max = window.LEVELS.length;
    state.level.targetSeams = state.seamPatterns.length;
    state.level.completedSeams = 0;
    state.level.progress = 0;

    state.input.selectedBobbinId = null;
    state.input.hoveredPegId = null;
    updateHUD();
  }

  function updateHUD() {
    hudLevel.textContent = String(state.level.current);
    hudScore.textContent = String(state.score.current);
    hudProgress.textContent = `${Math.round(state.level.progress * 100)}%`;
    const threadPct =
      state.threadReserves.maxTotal > 0
        ? Math.round((state.threadReserves.total / state.threadReserves.maxTotal) * 100)
        : 0;
    hudThread.textContent = `${threadPct}%`;
  }

  function showOverlay(title, text, buttonLabel) {
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    overlayBtn.textContent = buttonLabel;
    overlay.classList.remove("hidden");
  }

  function hideOverlay() {
    overlay.classList.add("hidden");
  }

  function startGame() {
    state.mode = "playing";
    btnPause.textContent = "Pause";
    hideOverlay();
  }

  function togglePause() {
    if (state.mode === "playing") {
      state.mode = "paused";
      btnPause.textContent = "Resume";
      showOverlay("Paused", "Take a breather — your bobbins are waiting.", "Resume");
    } else if (state.mode === "paused") {
      startGame();
    }
  }

  function getPointerPos(evt) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (evt.clientX - rect.left) * scaleX,
      y: (evt.clientY - rect.top) * scaleY,
    };
  }

  function findBobbinAt(x, y) {
    const r = window.CONFIG.BOBBIN_RADIUS + 6;
    return state.bobbins.find((b) => Math.hypot(b.x - x, b.y - y) <= r) || null;
  }

  function findPegAt(x, y) {
    const r = window.CONFIG.PEG_RADIUS + 10;
    return state.pegs.find((p) => Math.hypot(p.x - x, p.y - y) <= r) || null;
  }

  canvas.addEventListener("pointerdown", (evt) => {
    if (state.mode !== "playing") return;
    const pos = getPointerPos(evt);
    state.input.pointerX = pos.x;
    state.input.pointerY = pos.y;
    state.input.isDown = true;

    const bobbin = findBobbinAt(pos.x, pos.y);
    if (bobbin) {
      state.input.selectedBobbinId = bobbin.id;
    }
  });

  canvas.addEventListener("pointermove", (evt) => {
    const pos = getPointerPos(evt);
    state.input.pointerX = pos.x;
    state.input.pointerY = pos.y;
    const peg = findPegAt(pos.x, pos.y);
    state.input.hoveredPegId = peg ? peg.id : null;
  });

  window.addEventListener("pointerup", () => {
    state.input.isDown = false;
    state.input.selectedBobbinId = null;
  });

  overlayBtn.addEventListener("click", () => {
    if (state.mode === "title" || state.mode === "paused") {
      startGame();
    } else if (state.mode === "gameOver" || state.mode === "levelComplete") {
      loadLevel(0);
      startGame();
    }
  });

  btnPause.addEventListener("click", togglePause);
  btnReset.addEventListener("click", () => {
    loadLevel(state.level.current - 1);
    if (state.mode !== "title") startGame();
  });

  function update(dt) {
    if (state.mode !== "playing") return;

    state.elapsed += dt;

    // Rotate gears
    state.gears.forEach((gear) => {
      gear.angle += gear.speed * dt;
    });

    // Update level progress from completed seam patterns
    const completed = state.seamPatterns.filter((s) => s.completed).length;
    state.level.completedSeams = completed;
    state.level.progress =
      state.level.targetSeams > 0 ? completed / state.level.targetSeams : 0;

    updateHUD();
  }

  function loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const rawDt = (timestamp - lastTime) / 1000;
    lastTime = timestamp;
    const dt = Math.min(rawDt, window.CONFIG.MAX_DELTA);

    update(dt);
    window.Renderer.render(ctx, state);
    requestAnimationFrame(loop);
  }

  // Initialize
  loadLevel(0);
  window.Renderer.render(ctx, state);
  requestAnimationFrame(loop);
})();
