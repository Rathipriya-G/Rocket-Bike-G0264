import { groundY, level, obstacleAt, PLAYER_SCREEN_X } from "./levels.js";

const REFERENCE_FRAME_MS = 1000 / 60;
const BRAKE_DECELERATION = 0.16;
const ROLLING_FRICTION = 0.992;
const MAX_FORWARD_SPEED = 9.2;
const BOOST_BURST_MS = 420;
const BOOST_COOLDOWN_MS = 1100;
const BOOST_ACCELERATION = 0.28;
const BOOST_IMPULSE = 1.4;
const BOOST_HEAT_PER_FRAME = 1.6;
const HEAT_COOLING_PER_FRAME = 0.65;
export const MAX_HEAT = 100;
export const HEAT_WARNING_THRESHOLD = 65;
export const HEAT_CRITICAL_THRESHOLD = 85;
export const HEAT_RECOVERY_THRESHOLD = 32;

export function updateBike(bike, input, delta) {
  if (bike.crashed) return { crashed: true };

  let remaining = Math.max(0, delta);
  let result = { landed: false, boostActivated: false };
  let boostActivated = false;
  let firstStep = true;
  while (remaining > 0) {
    const substepMs = Math.min(remaining, REFERENCE_FRAME_MS);
    const stepInput = !firstStep && (input.jump || input.boost)
      ? { ...input, jump: false, boost: false }
      : input;
    result = updateBikeStep(bike, stepInput, substepMs / REFERENCE_FRAME_MS);
    boostActivated = boostActivated || result.boostActivated;
    if (result.crashed || result.finished) return { ...result, boostActivated };
    remaining -= substepMs;
    firstStep = false;
  }
  return { ...result, boostActivated };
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

  const recoveringFromOverheat = bike.overheated;
  if (recoveringFromOverheat) {
    bike.heat = Math.max(0, bike.heat - HEAT_COOLING_PER_FRAME * step);
    if (bike.heat <= HEAT_RECOVERY_THRESHOLD) bike.overheated = false;
  }

  let boostActivated = false;
  if (input.boost && bike.boostCooldown <= 0 && !bike.overheated) {
    bike.boostRemaining = BOOST_BURST_MS;
    bike.boostCooldown = BOOST_COOLDOWN_MS;
    bike.velocityX = Math.min(MAX_FORWARD_SPEED, bike.velocityX + BOOST_IMPULSE);
    boostActivated = true;
  }

  if (bike.boostRemaining > 0 && !bike.overheated) {
    bike.velocityX += BOOST_ACCELERATION * step;
    bike.heat = Math.min(MAX_HEAT, bike.heat + BOOST_HEAT_PER_FRAME * step);
    if (bike.heat === MAX_HEAT) {
      bike.overheated = true;
      bike.boostRemaining = 0;
    }
  } else if (!recoveringFromOverheat) {
    bike.heat = Math.max(0, bike.heat - HEAT_COOLING_PER_FRAME * step);
  }
  bike.boostRemaining = Math.max(0, bike.boostRemaining - step * REFERENCE_FRAME_MS);
  bike.boostCooldown = Math.max(0, bike.boostCooldown - step * REFERENCE_FRAME_MS);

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
    return { crashed: true, boostActivated };
  }

  if (bike.x >= finishX) return { finished: true, boostActivated };
  return { landed: !wasGrounded && bike.grounded, boostActivated };
}

export function getGroundY(x) {
  return groundY(x);
}
