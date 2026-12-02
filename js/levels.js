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
    obstacles: [1050],
  },
  {
    number: 2,
    name: "RIDGE RUN",
    startX: 50,
    length: 3400,
    finishX: 3165,
    groundBase: 405,
    terrain: { short: 20, medium: 9, long: 12 },
    obstacles: [800, 1450, 2100, 2750],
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

export function groundY(x) {
  return level.groundBase
    + Math.sin(x * 0.006) * level.terrain.short
    + Math.sin(x * 0.015 + 1.2) * level.terrain.medium
    + Math.sin(x * 0.0025) * level.terrain.long;
}
