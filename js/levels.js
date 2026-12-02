export const PLAYER_SCREEN_X = 235;

export const level = {
  startX: 50,
  length: 7200,
  groundBase: 405,
  obstacles: [640, 1110, 1630, 2190, 2710, 3260, 3790, 4370, 4920, 5510, 6120, 6710],
};

export function groundY(x) {
  return level.groundBase
    + Math.sin(x * 0.006) * 32
    + Math.sin(x * 0.015 + 1.2) * 15
    + Math.sin(x * 0.0025) * 28;
}

export function obstacleAt(x, radius) {
  return level.obstacles.find((obstacleX) => Math.abs(obstacleX - x) < radius);
}
