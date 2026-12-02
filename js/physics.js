import { groundY, level, obstacleAt, PLAYER_SCREEN_X } from "./levels.js";

const REFERENCE_FRAME_MS = 1000 / 60;
const THROTTLE_ACCELERATION = 0.12;
const BRAKE_DECELERATION = 0.16;
const ROLLING_FRICTION = 0.992;
const MAX_FORWARD_SPEED = 9.2;

export function updateBike(bike, input, delta) {
  if (bike.crashed) return { crashed: true };

  let remaining = Math.max(0, delta);
  let result = { landed: false };
  let firstStep = true;
  while (remaining > 0) {
    const substepMs = Math.min(remaining, REFERENCE_FRAME_MS);
    const stepInput = input.jump && !firstStep ? { ...input, jump: false } : input;
    result = updateBikeStep(bike, stepInput, substepMs / REFERENCE_FRAME_MS);
    if (result.crashed || result.finished) return result;
    remaining -= substepMs;
    firstStep = false;
  }
  return result;
}

function updateBikeStep(bike, input, step) {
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
    bike.velocityX += THROTTLE_ACCELERATION * step;
    bike.heat = Math.min(100, bike.heat + 0.7 * step);
    if (bike.heat === 100) bike.overheated = true;
  } else if (!input.throttle) {
    bike.heat = Math.max(0, bike.heat - 0.65 * step);
    if (bike.overheated && bike.heat <= 32) bike.overheated = false;
  }

  if (input.brake) bike.velocityX -= BRAKE_DECELERATION * step;
  bike.velocityX *= Math.pow(ROLLING_FRICTION, step);
  bike.velocityX = Math.max(0, Math.min(MAX_FORWARD_SPEED, bike.velocityX));

  const finishX = Math.max(level.startX, level.length - PLAYER_SCREEN_X);
  bike.x = Math.max(level.startX, Math.min(finishX, bike.x + bike.velocityX * step));
  if (bike.x >= finishX) bike.velocityX = 0;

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
  const steering = (input.steerRight ? 1 : 0) - (input.steerLeft ? 1 : 0);
  const targetAngle = bike.grounded ? slope : bike.velocityY * 0.012 + steering * 0.45;
  const angleResponse = 1 - Math.pow(1 - 0.12, step);
  bike.angle += (targetAngle - bike.angle) * angleResponse;

  const obstacle = obstacleAt(bike.x + 20, 13);
  if (obstacle && bike.y > groundY(obstacle) - 48) {
    bike.crashed = true;
    bike.velocityX = 0;
    return { crashed: true };
  }

  if (bike.x >= finishX) return { finished: true };
  return { landed: !wasGrounded && bike.grounded };
}

export function getGroundY(x) {
  return groundY(x);
}
