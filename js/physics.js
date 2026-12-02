import { groundY, level, obstacleAt } from "./levels.js";

export function updateBike(bike, input, delta) {
  if (bike.crashed) return { crashed: true };

  const step = Math.min(delta / 16.67, 2);
  const wasGrounded = bike.grounded;
  const jumpGround = groundY(bike.x) - 13;

  if (input.jump) bike.jumpBuffer = 10;
  else bike.jumpBuffer = Math.max(0, bike.jumpBuffer - step);

  if (bike.jumpBuffer > 0 && (bike.grounded || bike.y >= jumpGround - 24)) {
    bike.velocityY = -12;
    bike.grounded = false;
    bike.jumpBuffer = 0;
  }

  if (input.throttle && !bike.overheated) {
    bike.velocityX += 0.12 * step;
    bike.heat = Math.min(100, bike.heat + 0.7 * step);
    if (bike.heat === 100) bike.overheated = true;
  } else if (!input.throttle) {
    bike.heat = Math.max(0, bike.heat - 0.65 * step);
    if (bike.overheated && bike.heat <= 32) bike.overheated = false;
  }

  if (input.brake) bike.velocityX -= 0.16 * step;
  bike.velocityX = Math.max(0, Math.min(9.2, bike.velocityX));
  bike.velocityX *= Math.pow(0.994, step);
  bike.x += bike.velocityX * step;

  bike.velocityY += 0.38 * step;
  bike.y += bike.velocityY * step;

  const ground = groundY(bike.x) - 13;
  if (bike.y >= ground) {
    bike.y = ground;
    bike.velocityY = 0;
    bike.grounded = true;
  } else {
    bike.grounded = false;
  }

  const nextGround = groundY(bike.x + 10);
  const slope = Math.atan2(nextGround - groundY(bike.x - 10), 20);
  bike.angle += ((bike.grounded ? slope : bike.velocityY * 0.012) - bike.angle) * 0.12;

  const obstacle = obstacleAt(bike.x + 20, 13);
  if (obstacle && bike.y > groundY(obstacle) - 48) {
    bike.crashed = true;
    bike.velocityX = 0;
    return { crashed: true };
  }

  if (bike.x >= level.length) return { finished: true };
  return { landed: !wasGrounded && bike.grounded };
}

export function getGroundY(x) {
  return groundY(x);
}
