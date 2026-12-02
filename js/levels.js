export const PLAYER_SCREEN_X = 235;
export const PLAYER_START_X = 90;

export const level = {
  number: 1,
  name: "TRAINING",
  startX: 50,
  length: 2050,
  groundBase: 405,
  obstacles: [1050],
};

export function groundY(x) {
  return level.groundBase
    + Math.sin(x * 0.006) * 12
    + Math.sin(x * 0.015 + 1.2) * 5
    + Math.sin(x * 0.0025) * 8;
}
