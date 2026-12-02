export const PLAYER_SCREEN_X = 235;
export const PLAYER_START_X = 90;

export const levels = [
  {
    number: 1,
    name: "TRAINING",
    startX: 50,
    length: 2050,
    finishX: 1815,
    groundBase: 405,
    terrain: { short: 12, medium: 5, long: 8 },
    palette: {
      skyTop: "#bfd3a4",
      skyMiddle: "#e5d6a5",
      skyBottom: "#e9c888",
      sun: "rgba(255, 246, 202, 0.55)",
      farRidge: "#a9bf91",
      nearRidge: "#809a74",
      trail: "#526b48",
      trailEdge: "#304d38",
      trailMark: "rgba(222, 222, 156, 0.4)",
      rock: "#4a5143",
      rockHighlight: "rgba(234, 224, 172, 0.47)",
    },
    obstacles: [1050],
  },
  {
    number: 2,
    name: "RIDGE RUN",
    startX: 50,
    length: 4550,
    finishX: 4315,
    timeLimitMs: 30000,
    groundBase: 405,
    terrain: { short: 24, medium: 12, long: 16 },
    palette: {
      skyTop: "#9bb2bd",
      skyMiddle: "#ccd7d2",
      skyBottom: "#e0d9bd",
      sun: "rgba(255, 244, 215, 0.55)",
      farRidge: "#8299a1",
      nearRidge: "#5c7680",
      trail: "#425c5c",
      trailEdge: "#293f43",
      trailMark: "rgba(210, 226, 204, 0.32)",
      rock: "#39484d",
      rockHighlight: "rgba(219, 232, 215, 0.46)",
    },
    obstacles: [800, 1450, 2100, 2750, 3400, 4050],
    barriers: [
      {
        id: "ridge-lift-gate",
        x: 3150,
        periodMs: 6500,
        openDurationMs: 4000,
        transitionMs: 500,
        width: 20,
        height: 185,
        liftDistance: 205,
        clearanceX: 75,
        passableLift: 0.4,
      },
    ],
  },
];

export let level = levels[0];

export function selectLevel(number) {
  const selectedLevel = levels.find((candidate) => candidate.number === number);
  if (!selectedLevel) throw new RangeError(`Unknown level: ${number}`);
  level = selectedLevel;
  return level;
}

export function getNextLevel() {
  return levels[levels.indexOf(level) + 1];
}

export function getBarrierLift(barrier, elapsedMs) {
  const phase = Math.max(0, elapsedMs) % barrier.periodMs;
  const closeStart = barrier.openDurationMs - barrier.transitionMs;

  if (phase < barrier.transitionMs) return phase / barrier.transitionMs;
  if (phase < closeStart) return 1;
  if (phase < barrier.openDurationMs) {
    return 1 - (phase - closeStart) / barrier.transitionMs;
  }
  return 0;
}

export function groundY(x) {
  return level.groundBase
    + Math.sin(x * 0.006) * level.terrain.short
    + Math.sin(x * 0.015 + 1.2) * level.terrain.medium
    + Math.sin(x * 0.0025) * level.terrain.long;
}
