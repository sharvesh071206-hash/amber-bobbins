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
];
