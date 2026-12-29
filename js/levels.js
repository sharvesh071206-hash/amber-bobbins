// Level definitions for Amber Bobbins
window.LEVELS = [
  {
    id: 1,
    name: "Tutorial Cavern",
    timeLimit: 120,
    threadReserves: {
      gold: 600,
    },
    pegs: [
      { id: "p1", x: 260, y: 290 },
      { id: "p2", x: 700, y: 290 },
    ],
    bobbins: [
      { id: "b1", color: "gold", x: 480, y: 290, attachedPegId: "p1", reserve: 600, maxReserve: 600 },
    ],
    seamPatterns: [
      { id: "s1", fromPegId: "p1", toPegId: "p2", color: "gold", completed: false },
      { id: "s2", fromPegId: "p2", toPegId: "p1", color: "gold", completed: false },
    ],
    // Keep resin hazards and moving gears inactive in the calm tutorial cavern
    gears: [],
    resinHazards: [],
  },
  {
    id: 2,
    name: "Resin Chamber",
    timeLimit: 110,
    threadReserves: {
      gold: 480,
      teal: 420,
    },
    pegs: [
      { id: "p1", x: 160, y: 150 },
      { id: "p2", x: 360, y: 115 },
      { id: "p3", x: 600, y: 125 },
      { id: "p4", x: 790, y: 185 },
      { id: "p5", x: 170, y: 420 },
      { id: "p6", x: 400, y: 455 },
      { id: "p7", x: 620, y: 430 },
      { id: "p8", x: 790, y: 360 },
    ],
    bobbins: [
      { id: "b1", color: "gold", x: 160, y: 150, attachedPegId: "p1", reserve: 480, maxReserve: 480 },
      { id: "b2", color: "teal", x: 170, y: 420, attachedPegId: "p5", reserve: 420, maxReserve: 420 },
    ],
    seamPatterns: [
      { id: "s1", fromPegId: "p1", toPegId: "p2", color: "gold", completed: false },
      { id: "s2", fromPegId: "p2", toPegId: "p3", color: "gold", completed: false },
      { id: "s3", fromPegId: "p3", toPegId: "p4", color: "gold", completed: false },
      { id: "s4", fromPegId: "p5", toPegId: "p6", color: "teal", completed: false },
      { id: "s5", fromPegId: "p6", toPegId: "p7", color: "teal", completed: false },
      { id: "s6", fromPegId: "p7", toPegId: "p8", color: "teal", completed: false },
    ],
    gears: [
      { id: "g1", x: 320, y: 280, radius: 42, teeth: 10, angle: 0, speed: 0.9 },
      { id: "g2", x: 620, y: 270, radius: 48, teeth: 12, angle: 0.3, speed: -0.8 },
    ],
    resinHazards: [
      { id: "r1", x: 480, y: 265, radius: 40, pulsePhase: 0.4, active: true },
      { id: "r2", x: 250, y: 330, radius: 24, pulsePhase: 2.1, active: true },
      { id: "r3", x: 710, y: 295, radius: 24, pulsePhase: 3.3, active: true },
    ],
  },
  {
    id: 3,
    name: "Three Rings",
    timeLimit: 140,
    threadReserves: {
      gold: 520,
      teal: 520,
      copper: 380,
    },
    rings: [
      { id: "ring1", label: "Sunburst Ring", x: 225, y: 290, radius: 112, color: "gold" },
      { id: "ring2", label: "Relic Ring", x: 480, y: 290, radius: 118, color: "teal" },
      { id: "ring3", label: "Ember Ring", x: 735, y: 290, radius: 112, color: "copper" },
    ],
    pegs: [
      // Ring 1 (Gold)
      { id: "p1", x: 135, y: 225 },
      { id: "p2", x: 225, y: 185 },
      { id: "p3", x: 325, y: 290 },
      // Ring 2 (Teal)
      { id: "p4", x: 390, y: 225 },
      { id: "p5", x: 480, y: 180 },
      { id: "p6", x: 580, y: 290 },
      // Ring 3 (Copper)
      { id: "p7", x: 645, y: 225 },
      { id: "p8", x: 735, y: 185 },
      { id: "p9", x: 825, y: 290 },
    ],
    bobbins: [
      { id: "b1", color: "gold", x: 135, y: 225, attachedPegId: "p1", reserve: 520, maxReserve: 520 },
      { id: "b2", color: "teal", x: 390, y: 225, attachedPegId: "p4", reserve: 520, maxReserve: 520 },
      { id: "b3", color: "copper", x: 645, y: 225, attachedPegId: "p7", reserve: 380, maxReserve: 380 },
    ],
    seamPatterns: [
      { id: "s1", fromPegId: "p1", toPegId: "p2", color: "gold", completed: false },
      { id: "s2", fromPegId: "p2", toPegId: "p3", color: "gold", completed: false },
      { id: "s3", fromPegId: "p4", toPegId: "p5", color: "teal", completed: false },
      { id: "s4", fromPegId: "p5", toPegId: "p6", color: "teal", completed: false },
      { id: "s5", fromPegId: "p7", toPegId: "p8", color: "copper", completed: false },
      { id: "s6", fromPegId: "p8", toPegId: "p9", color: "copper", completed: false },
      { id: "s7", fromPegId: "p3", toPegId: "p4", color: "gold", completed: false },
      { id: "s8", fromPegId: "p6", toPegId: "p7", color: "teal", completed: false },
    ],
    gears: [
      { id: "g1", x: 225, y: 315, radius: 34, teeth: 10, angle: 0, speed: 0.7 },
      { id: "g2", x: 480, y: 315, radius: 38, teeth: 12, angle: 0.4, speed: -0.7 },
      { id: "g3", x: 735, y: 315, radius: 34, teeth: 10, angle: 0.2, speed: 0.8 },
    ],
    resinHazards: [
      { id: "r1", x: 355, y: 420, radius: 26, pulsePhase: 0.5, active: true },
      { id: "r2", x: 605, y: 420, radius: 26, pulsePhase: 2.0, active: true },
    ],
  },
];
