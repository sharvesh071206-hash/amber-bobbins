// Level definitions for Amber Bobbins
window.LEVELS = [
  {
    id: 1,
    name: "First Stitch",
    threadReserves: {
      gold: 420,
      copper: 320,
    },
    pegs: [
      { id: "p1", x: 180, y: 170 },
      { id: "p2", x: 380, y: 140 },
      { id: "p3", x: 580, y: 170 },
      { id: "p4", x: 760, y: 220 },
      { id: "p5", x: 260, y: 390 },
      { id: "p6", x: 480, y: 420 },
      { id: "p7", x: 700, y: 390 },
    ],
    bobbins: [
      { id: "b1", color: "gold", x: 180, y: 170, attachedPegId: "p1", reserve: 420, maxReserve: 420 },
      { id: "b2", color: "copper", x: 260, y: 390, attachedPegId: "p5", reserve: 320, maxReserve: 320 },
    ],
    seamPatterns: [
      { id: "s1", fromPegId: "p1", toPegId: "p2", color: "gold", completed: false },
      { id: "s2", fromPegId: "p2", toPegId: "p3", color: "gold", completed: false },
      { id: "s3", fromPegId: "p3", toPegId: "p4", color: "gold", completed: false },
      { id: "s4", fromPegId: "p5", toPegId: "p6", color: "copper", completed: false },
      { id: "s5", fromPegId: "p6", toPegId: "p7", color: "copper", completed: false },
    ],
    gears: [
      { id: "g1", x: 480, y: 285, radius: 46, teeth: 12, angle: 0, speed: 0.7 },
      { id: "g2", x: 548, y: 285, radius: 28, teeth: 8, angle: 0.4, speed: -1.15 },
    ],
    resinHazards: [
      { id: "r1", x: 355, y: 295, radius: 34, pulsePhase: 0, active: true },
      { id: "r2", x: 655, y: 285, radius: 28, pulsePhase: 1.7, active: true },
    ],
  },
];
