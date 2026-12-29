// Global configuration and fossilized amber cavern palette for Amber Bobbins
window.CONFIG = {
  CANVAS_WIDTH: 960,
  CANVAS_HEIGHT: 580,
  MAX_DELTA: 0.05, // seconds, clamps frame spikes

  COLORS: {
    // Cavern stone & lighting
    rockBase: "#21140c",
    rockStrata: "rgba(92, 54, 24, 0.18)",
    warmGlow: "rgba(245, 140, 32, 0.16)",
    turquoiseGlow: "rgba(79, 209, 197, 0.11)",
    gridLine: "rgba(226, 181, 108, 0.06)",

    // Brass / bronze trim
    brassDark: "#4e3117",
    brassMid: "#a67237",
    brassLight: "#e8be74",

    // Pegs
    pegOuter: "#c48d49",
    pegInner: "#28170b",
    pegHighlight: "#ffe08a",
    pegRune: "#4fd1c5",

    // Mechanical gears
    gearFill: "#754f25",
    gearBevel: "#a87638",
    gearStroke: "#e4b96c",
    gearHub: "#23140a",
    gearGem: "#4fd1c5",

    // Fossilized amber resin hazards
    resinCore: "rgba(232, 128, 16, 0.82)",
    resinDeep: "rgba(165, 72, 8, 0.9)",
    resinGlow: "rgba(255, 174, 52, 0.28)",
    resinEdge: "#ffcb6b",

    // Threads
    threadGold: "#ffd062",
    threadCopper: "#e8825a",
    threadTeal: "#4fd1c5",
  },

  BOBBIN_RADIUS: 22,
  PEG_RADIUS: 11,
};
