// Main game loop, menu screens, level unlocking, stitching logic, and HUD updates
(function () {
  const UNLOCK_KEY = "amberBobbinsUnlockedLevel";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const hudLevel = document.getElementById("hud-level");
  const hudScore = document.getElementById("hud-score");
  const hudTime = document.getElementById("hud-time");
  const statTime = document.getElementById("stat-time");
  const hudSeams = document.getElementById("hud-seams");

  const previewCanvas = document.getElementById("patternPreviewCanvas");
  const previewCtx = previewCanvas ? previewCanvas.getContext("2d") : null;
  const previewLevelName = document.getElementById("preview-level-name");
  const seamStepsList = document.getElementById("seam-steps-list");
  const reserveTotalLabel = document.getElementById("reserve-total-label");
  const reserveList = document.getElementById("reserve-list");

  const btnUnwind = document.getElementById("btn-unwind");
  const btnHelp = document.getElementById("btn-help");

  const hudLevelName = document.getElementById("hud-level-name");
  const hudObjective = document.getElementById("hud-objective");
  const hudGoldenBar = document.getElementById("hud-golden-bar");
  const hudPct = document.getElementById("hud-pct");
  const hudThreadPct = document.getElementById("hud-thread-pct");

  const tutorialBar = document.getElementById("tutorial-bar");
  const tutorialStepPill = document.getElementById("tutorial-step-pill");
  const tutorialText = document.getElementById("tutorial-text");
  const btnRepeatGuide = document.getElementById("btn-repeat-guide");

  const TUTORIAL_STEPS = [
    { pill: "Step 1/3", text: "Select the left peg (P1) — click it or press 1." },
    { pill: "Step 2/3", text: "Connect to the central bobbin (B1) — click it or press B." },
    { pill: "Step 3/3", text: "Finish the seam at the right peg (P2) — drag B1 to P2 or press 2 + Space." },
    { pill: "Done!", text: "Great work! Complete the return seam to unlock Level 2." },
  ];

  function updateTutorialBar() {
    if (!tutorialBar) return;
    const show = state.mode === "playing" && state.level.current === 1 && state.tutorial.active;
    tutorialBar.classList.toggle("hidden", !show);
    if (!show) return;
    const info = TUTORIAL_STEPS[Math.min(state.tutorial.step, TUTORIAL_STEPS.length - 1)];
    if (tutorialStepPill) tutorialStepPill.textContent = info.pill;
    if (tutorialText) tutorialText.textContent = info.text;
  }

  function advanceTutorial(targetStep) {
    if (state.level.current !== 1 || !state.tutorial.active) return;
    if (state.tutorial.step === targetStep - 1) {
      state.tutorial.step = targetStep;
      updateTutorialBar();
    }
  }

  const overlay = document.getElementById("overlay");
  const screenTitle = document.getElementById("screen-title");
  const screenControls = document.getElementById("screen-controls");
  const screenLevels = document.getElementById("screen-levels");
  const screenStatus = document.getElementById("screen-status");

  const overlayTitle = document.getElementById("overlay-title");
  const overlayText = document.getElementById("overlay-text");
  const victoryStats = document.getElementById("victory-stats");
  const victoryScore = document.getElementById("victory-score");
  const victoryThread = document.getElementById("victory-thread");
  const overlayBtn = document.getElementById("overlay-btn");
  const overlayRestartBtn = document.getElementById("overlay-restart-btn");
  const overlayMenuBtn = document.getElementById("overlay-menu-btn");

  const btnPlay = document.getElementById("btn-play");
  const btnControls = document.getElementById("btn-controls");
  const btnControlsBack = document.getElementById("btn-controls-back");
  const btnLevels = document.getElementById("btn-levels");
  const btnLevelsBack = document.getElementById("btn-levels-back");
  const levelGrid = document.getElementById("level-grid");

  const btnPause = document.getElementById("btn-pause");
  const btnReset = document.getElementById("btn-reset");

  let state = window.createInitialState();
  let lastTime = 0;

  function getUnlockedLevel() {
    try {
      const saved = parseInt(localStorage.getItem(UNLOCK_KEY), 10);
      return Number.isFinite(saved) && saved >= 1 ? saved : 1;
    } catch {
      return 1;
    }
  }

  function unlockLevel(levelNum) {
    const current = getUnlockedLevel();
    if (levelNum > current) {
      try {
        localStorage.setItem(UNLOCK_KEY, String(levelNum));
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }
  }

  function showScreen(activeEl) {
    overlay.classList.remove("hidden");
    [screenTitle, screenControls, screenLevels, screenStatus].forEach((el) => {
      if (el === activeEl) el.classList.remove("hidden");
      else el.classList.add("hidden");
    });
  }

  function hideOverlay() {
    overlay.classList.add("hidden");
  }

  function renderLevelGrid() {
    const unlocked = getUnlockedLevel();
    levelGrid.innerHTML = "";
    window.LEVELS.forEach((lvl, idx) => {
      const isUnlocked = lvl.id <= unlocked;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-tile";
      btn.disabled = !isUnlocked;
      btn.innerHTML = `
        <span class="level-num">Level ${lvl.id}</span>
        <span class="level-name">${lvl.name}</span>
        <span class="level-state">${isUnlocked ? "Unlocked" : "Locked"}</span>
      `;
      if (isUnlocked) {
        btn.addEventListener("click", () => {
          loadLevel(idx);
          startGame();
        });
      }
      levelGrid.appendChild(btn);
    });
  }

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
    state.level.timeLimit = def.timeLimit || 90;
    state.level.timeRemaining = state.level.timeLimit;

    state.input.selectedBobbinId = null;
    state.input.hoveredBobbinId = null;
    state.input.hoveredPegId = null;
    state.tutorial.active = def.id === 1;
    state.tutorial.step = 0;
    updateHUD();
    updateTutorialBar();
  }

  function getThreadColorHex(color) {
    const c = window.CONFIG.COLORS;
    if (color === "copper") return c.threadCopper;
    if (color === "teal") return c.threadTeal;
    return c.threadGold;
  }

  function renderReserveBars() {
    if (!reserveList) return;
    reserveList.innerHTML = "";
    Object.entries(state.threadReserves.byColor).forEach(([color, info]) => {
      const pct = info.max > 0 ? Math.max(0, Math.round((info.remaining / info.max) * 100)) : 0;
      const isLow = pct <= 30;
      const hex = getThreadColorHex(color);
      const item = document.createElement("div");
      item.className = isLow ? "reserve-item low-thread" : "reserve-item";
      item.innerHTML = `
        <div class="reserve-row">
          <span class="reserve-color-name" style="color:${isLow ? "#ff8c69" : hex}">
            ${color}${isLow ? '<span class="reserve-low-badge">Low</span>' : ""}
          </span>
          <span>${info.remaining} / ${info.max} (${pct}%)</span>
        </div>
        <div class="reserve-track">
          <div class="reserve-fill" style="width:${pct}%;background-color:${hex};box-shadow:0 0 8px ${hex}"></div>
        </div>
      `;
      reserveList.appendChild(item);
    });
  }

  function formatTime(seconds) {
    const clamped = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function renderSeamChecklist() {
    if (!seamStepsList) return;
    seamStepsList.innerHTML = "";
    const nextIdx = state.seamPatterns.findIndex((s) => !s.completed);
    state.seamPatterns.forEach((seam, idx) => {
      const status = seam.completed ? "done" : idx === nextIdx ? "next" : "pending";
      const badge = status === "done" ? "Done" : status === "next" ? "Next" : "Wait";
      const hex = getThreadColorHex(seam.color);
      const item = document.createElement("div");
      item.className = `seam-step ${status}`;
      item.innerHTML = `
        <span class="seam-step-left">
          <span class="seam-dot" style="background:${hex}"></span>
          <span>${idx + 1}. ${seam.fromPegId.toUpperCase()} → ${seam.toPegId.toUpperCase()}</span>
        </span>
        <span class="seam-badge">${badge}</span>
      `;
      seamStepsList.appendChild(item);
    });
  }

  function updateHUD() {
    hudLevel.textContent = String(state.level.current);
    hudScore.textContent = String(state.score.current);
    hudSeams.textContent = `${state.level.completedSeams} / ${state.level.targetSeams} Seams`;

    if (hudTime) {
      hudTime.textContent = formatTime(state.level.timeRemaining);
    }
    if (statTime) {
      const isLow = state.mode === "playing" && state.level.timeRemaining <= 15;
      statTime.classList.toggle("low-time", isLow);
    }

    const threadPct =
      state.threadReserves.maxTotal > 0
        ? Math.round((state.threadReserves.total / state.threadReserves.maxTotal) * 100)
        : 0;
    const seamPct = Math.round(state.level.progress * 100);
    if (reserveTotalLabel) {
      reserveTotalLabel.textContent = `${threadPct}%`;
      reserveTotalLabel.classList.toggle("low", threadPct <= 30);
    }
    if (hudGoldenBar) hudGoldenBar.style.width = `${seamPct}%`;
    if (hudPct) hudPct.textContent = `${seamPct}%`;
    if (hudThreadPct) hudThreadPct.textContent = `${threadPct}%`;
    const activeLevel = window.LEVELS[state.level.current - 1];
    if (previewLevelName && activeLevel) previewLevelName.textContent = activeLevel.name;
    if (hudLevelName && activeLevel) {
      hudLevelName.textContent = `Level ${activeLevel.id} • ${activeLevel.name}`;
    }
    if (hudObjective) {
      const nextSeam = state.seamPatterns.find((s) => !s.completed);
      hudObjective.textContent = nextSeam
        ? `Next: ${nextSeam.fromPegId.toUpperCase()} → ${nextSeam.toPegId.toUpperCase()} (${nextSeam.color.toUpperCase()})`
        : "All seams complete!";
    }
    renderSeamChecklist();
    renderReserveBars();
    window.Renderer.renderPatternPreview(previewCtx, state);
  }

  function startGame() {
    state.mode = "playing";
    btnPause.textContent = "Pause";
    hideOverlay();
    updateTutorialBar();
  }

  function returnToTitle() {
    state.mode = "title";
    btnPause.textContent = "Pause";
    showScreen(screenTitle);
  }

  function togglePause() {
    if (state.mode === "playing") {
      state.mode = "paused";
      btnPause.textContent = "Resume";
      if (victoryStats) victoryStats.classList.add("hidden");
      overlayTitle.textContent = "Paused";
      overlayText.textContent = "Take a breather — your bobbins are waiting.";
      overlayBtn.textContent = "Resume";
      showScreen(screenStatus);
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
    const r = window.CONFIG.BOBBIN_RADIUS + 8;
    return state.bobbins.find((b) => Math.hypot(b.x - x, b.y - y) <= r) || null;
  }

  function findPegAt(x, y) {
    const r = window.CONFIG.PEG_RADIUS + 14;
    return state.pegs.find((p) => Math.hypot(p.x - x, p.y - y) <= r) || null;
  }

  function showFeedback(message, type) {
    state.feedback.message = message;
    state.feedback.type = type;
    state.feedback.timer = 1.6;
  }

  function spawnPulse(x, y, color, maxR) {
    state.feedback.pulses.push({
      x,
      y,
      r: 8,
      maxR: maxR || 64,
      color,
      life: 0.6,
      maxLife: 0.6,
    });
  }

  function spawnSparks(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 55 + Math.random() * 85;
      state.feedback.sparks.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        color,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8,
      });
    }
  }

  function lineIntersectsCircle(x1, y1, x2, y2, cx, cy, r) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(cx - x1, cy - y1) <= r;
    const t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / lenSq));
    const px = x1 + t * dx;
    const py = y1 + t * dy;
    return Math.hypot(cx - px, cy - py) <= r;
  }

  function tryCompleteSeam(bobbin, targetPeg) {
    if (!bobbin || !targetPeg || bobbin.attachedPegId === targetPeg.id) return;

    const nextIdx = state.seamPatterns.findIndex((s) => !s.completed);
    if (nextIdx === -1) return;
    const nextSeam = state.seamPatterns[nextIdx];

    const matchesEndpoints =
      (nextSeam.fromPegId === bobbin.attachedPegId && nextSeam.toPegId === targetPeg.id) ||
      (nextSeam.toPegId === bobbin.attachedPegId && nextSeam.fromPegId === targetPeg.id);

    const prevPegId = bobbin.attachedPegId;
    const fromPeg = state.pegs.find((p) => p.id === prevPegId);

    if (!matchesEndpoints || nextSeam.color !== bobbin.color) {
      state.score.combo = 0;
      if (fromPeg) {
        state.feedback.errorLine = {
          x1: fromPeg.x,
          y1: fromPeg.y,
          x2: targetPeg.x,
          y2: targetPeg.y,
          timer: 0.5,
        };
      }
      const msg =
        nextSeam.color !== bobbin.color
          ? `Invalid route! Use ${nextSeam.color.toUpperCase()} bobbin for Seam ${nextIdx + 1} (Z to unwind)`
          : `Invalid route! Expected ${nextSeam.fromPegId.toUpperCase()} → ${nextSeam.toPegId.toUpperCase()} (Z to unwind)`;
      showFeedback(msg, "error");
      return;
    }

    const seam = nextSeam;
    // Block winding through any hardened temporary resin obstacle
    if (fromPeg) {
      const blocker = state.resinHazards.find(
        (h) =>
          h.phase === "hardened" &&
          lineIntersectsCircle(fromPeg.x, fromPeg.y, targetPeg.x, targetPeg.y, h.x, h.y, h.radius)
      );
      if (blocker) {
        state.feedback.errorLine = {
          x1: fromPeg.x,
          y1: fromPeg.y,
          x2: targetPeg.x,
          y2: targetPeg.y,
          timer: 0.55,
        };
        showFeedback(`Blocked by hardened resin (${blocker.id.toUpperCase()})! Wait for it to clear.`, "error");
        return;
      }
    }

    const dist = fromPeg ? Math.round(Math.hypot(targetPeg.x - fromPeg.x, targetPeg.y - fromPeg.y)) : 0;
    const cost = Math.max(40, Math.round(dist * 0.5));

      if (bobbin.reserve < cost) {
      if (fromPeg) {
        state.feedback.errorLine = {
          x1: fromPeg.x,
          y1: fromPeg.y,
          x2: targetPeg.x,
          y2: targetPeg.y,
          timer: 0.55,
        };
      }
      // Defeat when available thread cannot complete the remaining seam
      state.mode = "gameOver";
      const remainingPct =
        state.threadReserves.maxTotal > 0
          ? Math.round((state.threadReserves.total / state.threadReserves.maxTotal) * 100)
          : 0;
      if (victoryStats) victoryStats.classList.remove("hidden");
      if (victoryScore) victoryScore.textContent = String(state.score.current);
      if (victoryThread) victoryThread.textContent = `${state.threadReserves.total} (${remainingPct}%)`;
      overlayTitle.textContent = "Out of Thread!";
      overlayText.textContent = `Available ${bobbin.color.toUpperCase()} thread (${bobbin.reserve}) cannot complete Seam ${nextIdx + 1} (needs ${cost}).`;
      overlayBtn.textContent = "Restart Level";
      showScreen(screenStatus);
      return;
    }

    seam.completed = true;
    bobbin.reserve = Math.max(0, bobbin.reserve - cost);
    bobbin.attachedPegId = targetPeg.id;
    bobbin.x = targetPeg.x;
    bobbin.y = targetPeg.y;

    state.threadReserves.total = Math.max(0, state.threadReserves.total - cost);
    if (state.threadReserves.byColor[bobbin.color]) {
      state.threadReserves.byColor[bobbin.color].remaining = bobbin.reserve;
    }
    state.threadReserves.activeThreads.push({
      seamId: seam.id,
      fromPegId: prevPegId,
      toPegId: targetPeg.id,
      color: seam.color,
      bobbinId: bobbin.id,
      cost,
      progress: 0, // animates 0 -> 1
    });

    state.score.combo += 1;
    const points = 100 + (state.score.combo - 1) * 25;
    state.score.current += points;
    if (state.score.current > state.score.high) state.score.high = state.score.current;

    spawnSparks(targetPeg.x, targetPeg.y, getThreadColorHex(seam.color), 16);
    spawnPulse(targetPeg.x, targetPeg.y, getThreadColorHex(seam.color), 68);
    const streakLabel = state.score.combo > 1 ? ` (x${state.score.combo} streak)` : "";
    showFeedback(`✓ Seam ${nextIdx + 1} connected! +${points}${streakLabel}`, "success");
    if (targetPeg.id === "p2") advanceTutorial(3);

    // Transfer winding rotation impulse through connected gears (Level 2+)
    if (state.gears.length > 0) {
      state.gears.forEach((g, idx) => {
        const direction = idx % 2 === 0 ? 1 : -1;
        const strength = Math.pow(0.85, idx);
        g.impulse = (g.impulse || 0) + direction * 2.8 * strength;
      });
    }

    const completed = state.seamPatterns.filter((s) => s.completed).length;
    state.level.completedSeams = completed;
    state.level.progress = state.level.targetSeams > 0 ? completed / state.level.targetSeams : 0;
    updateHUD();

    if (completed === state.level.targetSeams) {
      state.mode = "levelComplete";
      const remainingPct =
        state.threadReserves.maxTotal > 0
          ? Math.round((state.threadReserves.total / state.threadReserves.maxTotal) * 100)
          : 0;
      if (victoryStats) victoryStats.classList.remove("hidden");
      if (victoryScore) victoryScore.textContent = String(state.score.current);
      if (victoryThread) victoryThread.textContent = `${state.threadReserves.total} (${remainingPct}%)`;
      if (state.level.current < window.LEVELS.length) {
        unlockLevel(state.level.current + 1);
        overlayTitle.textContent = `Level ${state.level.current} Complete!`;
        overlayText.textContent = `All required seams completed before the thread ran out.`;
        overlayBtn.textContent = `Continue to Level ${state.level.current + 1}`;
      } else {
        overlayTitle.textContent = "Cavern Restored!";
        overlayText.textContent = "You stitched every seam across all available levels.";
        overlayBtn.textContent = "Play Again";
      }
      showScreen(screenStatus);
    }
  }

  canvas.addEventListener("pointerdown", (evt) => {
    if (state.mode !== "playing") return;
    const pos = getPointerPos(evt);
    state.input.pointerX = pos.x;
    state.input.pointerY = pos.y;
    state.input.isDown = true;

    const bobbin = findBobbinAt(pos.x, pos.y);
    const peg = findPegAt(pos.x, pos.y);
    if (peg && peg.id === "p1") advanceTutorial(1);
    if (bobbin) {
      state.input.selectedBobbinId = bobbin.id;
      if (bobbin.id === "b1") advanceTutorial(2);
    }
  });

  canvas.addEventListener("pointermove", (evt) => {
    const pos = getPointerPos(evt);
    state.input.pointerX = pos.x;
    state.input.pointerY = pos.y;
    const bobbin = findBobbinAt(pos.x, pos.y);
    const peg = findPegAt(pos.x, pos.y);
    state.input.hoveredBobbinId = bobbin ? bobbin.id : null;
    state.input.hoveredPegId = peg ? peg.id : null;

    if (state.mode !== "playing") {
      canvas.style.cursor = "default";
    } else if (state.input.selectedBobbinId) {
      canvas.style.cursor = "grabbing";
    } else if (bobbin || peg) {
      canvas.style.cursor = "grab";
    } else {
      canvas.style.cursor = "default";
    }
  });

  window.addEventListener("pointerup", () => {
    if (state.mode === "playing" && state.input.selectedBobbinId && state.input.hoveredPegId) {
      const bobbin = state.bobbins.find((b) => b.id === state.input.selectedBobbinId);
      const peg = state.pegs.find((p) => p.id === state.input.hoveredPegId);
      tryCompleteSeam(bobbin, peg);
    }
    state.input.isDown = false;
    state.input.selectedBobbinId = null;
  });

  function unwindLatestConnection() {
    if (state.mode !== "playing") return;
    const latest = state.threadReserves.activeThreads.pop();
    if (!latest) return;

    const seam = state.seamPatterns.find((s) => s.id === latest.seamId);
    if (seam) seam.completed = false;

    const bobbin = state.bobbins.find((b) => b.id === latest.bobbinId);
    const prevPeg = state.pegs.find((p) => p.id === latest.fromPegId);
    if (bobbin && prevPeg) {
      bobbin.attachedPegId = prevPeg.id;
      bobbin.x = prevPeg.x;
      bobbin.y = prevPeg.y;
      bobbin.reserve = Math.min(bobbin.maxReserve, bobbin.reserve + (latest.cost || 0));
      if (state.threadReserves.byColor[bobbin.color]) {
        state.threadReserves.byColor[bobbin.color].remaining = bobbin.reserve;
      }
    }

    state.threadReserves.total = Math.min(
      state.threadReserves.maxTotal,
      state.threadReserves.total + (latest.cost || 0)
    );
    state.score.current = Math.max(0, state.score.current - 100);

    const completed = state.seamPatterns.filter((s) => s.completed).length;
    state.level.completedSeams = completed;
    state.level.progress = state.level.targetSeams > 0 ? completed / state.level.targetSeams : 0;
    updateHUD();
  }

  function confirmKeyboardAction() {
    if (state.mode !== "playing") return;
    const bobbin = state.bobbins.find((b) => b.id === state.input.selectedBobbinId) || state.bobbins[0];
    const peg = state.pegs.find((p) => p.id === state.input.hoveredPegId);
    if (bobbin && peg) {
      tryCompleteSeam(bobbin, peg);
    }
  }

  window.addEventListener("keydown", (evt) => {
    const key = evt.key.toLowerCase();

    if (key === "h") {
      evt.preventDefault();
      if (!overlay.classList.contains("hidden") && !screenControls.classList.contains("hidden")) {
        if (state.mode === "playing") hideOverlay();
        else showScreen(screenTitle);
      } else {
        showScreen(screenControls);
      }
      return;
    }

    if (key === "r") {
      evt.preventDefault();
      loadLevel(state.level.current - 1);
      startGame();
      return;
    }

    if (key === "z") {
      evt.preventDefault();
      unwindLatestConnection();
      return;
    }

    if (state.mode !== "playing") {
      if (key === " " && state.mode === "title") {
        evt.preventDefault();
        loadLevel(0);
        startGame();
      }
      return;
    }

    if (key === "b" || key === "tab") {
      evt.preventDefault();
      if (state.bobbins.length === 0) return;
      const idx = state.bobbins.findIndex((b) => b.id === state.input.selectedBobbinId);
      const next = state.bobbins[(idx + 1) % state.bobbins.length];
      state.input.selectedBobbinId = next.id;
      return;
    }

    if (key >= "1" && key <= "9") {
      const pegIndex = parseInt(key, 10) - 1;
      const peg = state.pegs[pegIndex];
      if (!peg) return;
      state.input.hoveredPegId = peg.id;
      const parkedBobbin = state.bobbins.find((b) => b.attachedPegId === peg.id);
      if (parkedBobbin && !state.input.selectedBobbinId) {
        state.input.selectedBobbinId = parkedBobbin.id;
      }
      return;
    }

    if (key === " ") {
      evt.preventDefault();
      confirmKeyboardAction();
    }
  });

  // Menu navigation listeners
  btnPlay.addEventListener("click", () => {
    loadLevel(0);
    startGame();
  });

  btnControls.addEventListener("click", () => showScreen(screenControls));
  btnControlsBack.addEventListener("click", () => {
    if (state.mode === "playing") hideOverlay();
    else showScreen(screenTitle);
  });

    if (btnRepeatGuide) {
      btnRepeatGuide.addEventListener("click", () => {
        state.tutorial.active = true;
        state.tutorial.step = 0;
        updateTutorialBar();
      });
    }

  if (btnUnwind) {
    btnUnwind.addEventListener("click", unwindLatestConnection);
  }

  if (btnHelp) {
    btnHelp.addEventListener("click", () => showScreen(screenControls));
  }

  btnLevels.addEventListener("click", () => {
    renderLevelGrid();
    showScreen(screenLevels);
  });
  btnLevelsBack.addEventListener("click", () => showScreen(screenTitle));

  overlayBtn.addEventListener("click", () => {
    if (state.mode === "paused") {
      startGame();
    } else if (state.mode === "levelComplete") {
      const nextIdx = state.level.current < window.LEVELS.length ? state.level.current : 0;
      loadLevel(nextIdx);
      startGame();
    } else {
      loadLevel(0);
      startGame();
    }
  });

  overlayMenuBtn.addEventListener("click", returnToTitle);
  if (overlayRestartBtn) {
    overlayRestartBtn.addEventListener("click", () => {
      loadLevel(state.level.current - 1);
      startGame();
    });
  }

  btnPause.addEventListener("click", togglePause);
  btnReset.addEventListener("click", () => {
    loadLevel(state.level.current - 1);
    if (state.mode !== "title") startGame();
  });

  function update(dt) {
    // Animate cavern backdrop continuously on title & active play
    if (state.mode === "paused") return;

    state.elapsed += dt;
    // Transfer rotational impulses from winding bobbins to neighbouring gears
    state.gears.forEach((gear) => {
      if (state.mode === "title") {
        gear.angle += gear.speed * dt;
      } else if (gear.impulse && Math.abs(gear.impulse) > 0.02) {
        gear.angle += gear.impulse * dt;
        gear.impulse *= Math.pow(0.22, dt);
      }
    });

    // Animate resin drip lifecycle (warning -> falling -> hardened -> idle)
    if (state.mode === "playing") {
      state.resinHazards.forEach((h, idx) => {
        if (!h.phase) {
          h.phase = "idle";
          h.phaseTimer = 1.8 + idx * 1.4;
        }
        h.phaseTimer -= dt;
        if (h.phase === "idle" && h.phaseTimer <= 0) {
          h.phase = "warning";
          h.phaseTimer = 1.6;
        } else if (h.phase === "warning" && h.phaseTimer <= 0) {
          h.phase = "falling";
          h.phaseTimer = 0.65;
          h.fallProgress = 0;
        } else if (h.phase === "falling") {
          h.fallProgress = Math.min(1, 1 - h.phaseTimer / 0.65);
          if (h.phaseTimer <= 0) {
            h.phase = "hardened";
            h.phaseTimer = 4.2;
            spawnSparks(h.x, h.y, "#ffcb6b", 10);
            spawnPulse(h.x, h.y, "#f5a623", h.radius + 32);
          }
        } else if (h.phase === "hardened" && h.phaseTimer <= 0) {
          h.phase = "idle";
          h.phaseTimer = 3.2;
        }
      });
    }

    // Animate winding thread progress & feedback effects
    state.threadReserves.activeThreads.forEach((seg) => {
      if (typeof seg.progress === "number" && seg.progress < 1) {
        seg.progress = Math.min(1, seg.progress + dt * 2.8);
      }
    });

    if (state.feedback.timer > 0) {
      state.feedback.timer = Math.max(0, state.feedback.timer - dt);
    }
    if (state.feedback.errorLine) {
      state.feedback.errorLine.timer -= dt;
      if (state.feedback.errorLine.timer <= 0) state.feedback.errorLine = null;
    }
    state.feedback.sparks.forEach((sp) => {
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      sp.life -= dt;
    });
    state.feedback.sparks = state.feedback.sparks.filter((sp) => sp.life > 0);
    state.feedback.pulses.forEach((p) => {
      p.life -= dt;
      const t = 1 - Math.max(0, p.life / p.maxLife);
      p.r = 8 + (p.maxR - 8) * t;
    });
    state.feedback.pulses = state.feedback.pulses.filter((p) => p.life > 0);

    if (state.mode === "playing") {
      state.level.timeRemaining = Math.max(0, state.level.timeRemaining - dt);
      if (hudTime) hudTime.textContent = formatTime(state.level.timeRemaining);
      if (statTime) statTime.classList.toggle("low-time", state.level.timeRemaining <= 15);

      if (state.level.timeRemaining <= 0) {
        state.mode = "gameOver";
        overlayTitle.textContent = "Time's Up!";
        overlayText.textContent = "The cavern gears spun down before every seam was stitched.";
        overlayBtn.textContent = "Retry Level";
        showScreen(screenStatus);
      }
    }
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

  // Initialize on Title screen
  loadLevel(0);
  showScreen(screenTitle);
  requestAnimationFrame(loop);
})();
