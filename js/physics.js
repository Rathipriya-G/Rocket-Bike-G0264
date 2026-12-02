import { getBarrierLift, groundY, level } from "./levels.js";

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
const BIKE_COLLISION_HALF_WIDTH = 38;
const BIKE_COLLISION_TOP = 58;
const BIKE_COLLISION_BOTTOM = 13;
const ROCK_HAZARD_HALF_WIDTH = 19;
const ROCK_HAZARD_HEIGHT = 24;

export function updateBike(bike, input, delta, elapsedMs = 0) {
  if (bike.crashed) {
    return { crashed: true, crashEvent: false, boostActivated: false, blockedByBarrier: false };
  }

  let remaining = Math.max(0, delta);
  let result = { landed: false, boostActivated: false };
  let boostActivated = false;
  let blockedByBarrier = false;
  let firstStep = true;
  let stepElapsedMs = Math.max(0, elapsedMs);
  while (remaining > 0) {
    const substepMs = Math.min(remaining, REFERENCE_FRAME_MS);
    const stepInput = !firstStep && (input.jump || input.boost)
      ? { ...input, jump: false, boost: false }
      : input;
    result = updateBikeStep(bike, stepInput, substepMs / REFERENCE_FRAME_MS, stepElapsedMs);
    boostActivated = boostActivated || result.boostActivated;
    blockedByBarrier = blockedByBarrier || result.blockedByBarrier;
    if (result.crashed || result.finished) {
      return { ...result, boostActivated, blockedByBarrier };
    }
    remaining -= substepMs;
    stepElapsedMs += substepMs;
    firstStep = false;
  }
  return { ...result, boostActivated, blockedByBarrier };
}

function updateBikeStep(bike, input, step, elapsedMs) {
  const wasGrounded = bike.grounded;
  const jumpGround = groundY(bike.x) - 13;
  const previousX = bike.x;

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

  const finishX = Math.max(level.startX, level.finishX);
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

  const collision = findRockCollision(previousX, bike.x, bike.y);
  if (collision !== undefined) {
    bike.crashed = true;
    bike.velocityX = 0;
    bike.velocityY = 0;
    bike.boostRemaining = 0;
    return { crashed: true, crashEvent: true, hazardX: collision, boostActivated };
  }

  const blockedBarrier = findClosedBarrierCollision(bike, previousX, bike.x, elapsedMs);
  if (blockedBarrier) {
    bike.x = Math.min(
      previousX,
      blockedBarrier.x - blockedBarrier.width / 2 - BIKE_COLLISION_HALF_WIDTH - 2,
    );
    bike.y = groundY(bike.x) - 13;
    bike.velocityX = 0;
    bike.velocityY = 0;
    bike.boostRemaining = 0;
    bike.grounded = true;
    return {
      blockedByBarrier: true,
      barrierId: blockedBarrier.id,
      boostActivated,
    };
  }

  if (previousX < finishX && bike.x >= finishX) return { finished: true, boostActivated };
  return { landed: !wasGrounded && bike.grounded, boostActivated };
}

function findClosedBarrierCollision(bike, previousX, currentX, elapsedMs) {
  for (const barrier of level.barriers || []) {
    let lift = bike.barrierPassageId === barrier.id
      ? 1
      : getBarrierLift(barrier, elapsedMs);
    const insidePassage = bike.x >= barrier.x - barrier.clearanceX
      && bike.x <= barrier.x + barrier.clearanceX;

    if (lift >= barrier.passableLift && insidePassage) {
      bike.barrierPassageId = barrier.id;
      lift = 1;
    }

    if (bike.barrierPassageId === barrier.id) {
      if (bike.x > barrier.x + barrier.clearanceX) bike.barrierPassageId = null;
      else continue;
    }

    const gateGround = groundY(barrier.x);
    const gateBottom = gateGround - lift * barrier.liftDistance;
    const gateTop = gateBottom - barrier.height;
    const bikeLeft = Math.min(previousX, currentX) - BIKE_COLLISION_HALF_WIDTH;
    const bikeRight = Math.max(previousX, currentX) + BIKE_COLLISION_HALF_WIDTH;
    const bikeTop = bike.y - BIKE_COLLISION_TOP;
    const bikeBottom = bike.y + BIKE_COLLISION_BOTTOM;
    const gateLeft = barrier.x - barrier.width / 2;
    const gateRight = barrier.x + barrier.width / 2;

    if (
      bikeRight >= gateLeft
      && bikeLeft <= gateRight
      && bikeBottom >= gateTop
      && bikeTop <= gateBottom
    ) {
      return barrier;
    }
  }

  return undefined;
}

function findRockCollision(previousX, currentX, bikeY) {
  const bikeLeft = Math.min(previousX, currentX) - BIKE_COLLISION_HALF_WIDTH;
  const bikeRight = Math.max(previousX, currentX) + BIKE_COLLISION_HALF_WIDTH;
  const bikeTop = bikeY - BIKE_COLLISION_TOP;
  const bikeBottom = bikeY + BIKE_COLLISION_BOTTOM;

  return level.obstacles.find((rockX) => {
    const rockLeft = rockX - ROCK_HAZARD_HALF_WIDTH;
    const rockRight = rockX + ROCK_HAZARD_HALF_WIDTH;
    const rockTop = groundY(rockX) - ROCK_HAZARD_HEIGHT;
    const rockBottom = groundY(rockX);
    return bikeRight >= rockLeft
      && bikeLeft <= rockRight
      && bikeBottom >= rockTop
      && bikeTop <= rockBottom;
  });
}

export function getGroundY(x) {
  return groundY(x);
}
