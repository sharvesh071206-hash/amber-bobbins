// Centralized game state for Amber Bobbins
window.createInitialState = function () {
  return {
    mode: "title", // 'title' | 'playing' | 'paused' | 'levelComplete' | 'gameOver'
    elapsed: 0,

    // Interactive spools carrying thread
    bobbins: [],

    // Fixed anchor pegs on the sewing board
    pegs: [],

    // Available thread supply per color and overall
    threadReserves: {
      total: 0,
      maxTotal: 0,
      byColor: {}, // e.g. { gold: { remaining, max } }
      activeThreads: [], // stitched segments: { fromPegId, toPegId, color, bobbinId }
    },

    // Target seam patterns the player needs to complete
    seamPatterns: [], // e.g. { id, fromPegId, toPegId, color, completed }

    // Rotating gear mechanisms/obstacles
    gears: [], // e.g. { id, x, y, radius, teeth, angle, speed }

    // Sticky amber resin hazards
    resinHazards: [], // e.g. { id, x, y, radius, pulsePhase, active }

    // Score & combo tracking
    score: {
      current: 0,
      high: 0,
      combo: 0,
    },

    // Level & completion progress
    level: {
      current: 1,
      max: 1,
      progress: 0, // 0..1
      targetSeams: 0,
      completedSeams: 0,
      timeLimit: 90,
      timeRemaining: 90,
    },

    // Pointer / drag interaction state
    input: {
      pointerX: 0,
      pointerY: 0,
      isDown: false,
      selectedBobbinId: null,
      hoveredBobbinId: null,
      hoveredPegId: null,
    },

    // Visual feedback for winding & correct/incorrect connections
    feedback: {
      message: "",
      type: "", // 'success' | 'error'
      timer: 0,
      errorLine: null, // { x1, y1, x2, y2, timer }
      sparks: [], // { x, y, vx, vy, color, life, maxLife }
      pulses: [], // { x, y, r, maxR, color, life, maxLife }
    },

    // Level 1 guided tutorial state
    tutorial: {
      active: true,
      step: 0, // 0: P1, 1: B1, 2: P2, 3: complete
    },
  };
};
