import { createBike, drawBike } from "./bike.js";
import { AudioEffects } from "./audio.js";
import { Hud } from "./hud.js";
import { Input } from "./input.js";
import { getGroundY, updateBike } from "./physics.js";
import { Particles } from "./particles.js";
import {
  getBarrierLift,
  getNextLevel,
  level,
  PLAYER_SCREEN_X,
  selectLevel,
} from "./levels.js";

const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");
const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;
const input = new Input();
const hud = new Hud();
const particles = new Particles();
const audio = new AudioEffects();
const pauseButton = document.querySelector("#pauseButton");
const restartButton = document.querySelector("#restartButton");
const GAME_STATES = Object.freeze({
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  LEVEL_COMPLETE: "levelComplete",
  WIN: "win",
  LOSE: "lose",
});
const ALLOWED_TRANSITIONS = {
  [GAME_STATES.MENU]: [GAME_STATES.PLAYING],
  [GAME_STATES.PLAYING]: [
    GAME_STATES.PAUSED,
    GAME_STATES.LEVEL_COMPLETE,
    GAME_STATES.WIN,
    GAME_STATES.LOSE,
  ],
  [GAME_STATES.PAUSED]: [GAME_STATES.PLAYING, GAME_STATES.MENU],
  [GAME_STATES.LEVEL_COMPLETE]: [GAME_STATES.PLAYING, GAME_STATES.MENU],
  [GAME_STATES.WIN]: [GAME_STATES.PLAYING, GAME_STATES.MENU],
  [GAME_STATES.LOSE]: [GAME_STATES.PLAYING, GAME_STATES.MENU],
};
const FIXED_STEP = 1000 / 60;
const MAX_FRAME_DELTA = 100;
const MAX_UPDATES_PER_FRAME = 5;
let bike = createBike();
let gameState = GAME_STATES.MENU;
let lastFrameTime = 0;
let accumulator = 0;
let animationFrameId = 0;
let gameTime = 0;
let exhaustTimer = 0;
let boostTrailTimer = 0;
let tutorialBoosted = false;

function resizeCanvas() {
  const { width, height } = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * pixelRatio);
  const pixelHeight = Math.round(height * pixelRatio);

  if (!pixelWidth || !pixelHeight) return;
  if (canvas.width === pixelWidth && canvas.height === pixelHeight) return;

  canvas.width = pixelWidth;
  canvas.height = pixelHeight;
  ctx.setTransform(pixelWidth / GAME_WIDTH, 0, 0, pixelHeight / GAME_HEIGHT, 0, 0);
}

function resetRide() {
  input.clear();
  lastFrameTime = 0;
  accumulator = 0;
  bike = createBike();
  bike.y = getGroundY(bike.x) - 13;
  particles.clear();
  gameTime = 0;
  exhaustTimer = 0;
  boostTrailTimer = 0;
  tutorialBoosted = false;
  hud.setTrainingTip(trainingTipForBike());
  hud.resetRide(bike);
}

function getRideSummary() {
  return {
    levelNumber: level.number,
    score: hud.getScore(bike),
    elapsedMs: gameTime,
  };
}

function trainingTipForBike() {
  const finishX = level.finishX;
  const nextHazard = level.obstacles.find((worldX) => worldX > bike.x);
  const jumpWarningDistance = level.number === 1 ? 420 : 360;
  const nextBarrier = (level.barriers || []).find((barrier) => barrier.x > bike.x);

  if (bike.x >= finishX - 250) return `Finish flag ahead—reach it to complete Level ${level.number}.`;
  if (level.number === 1 && bike.x > level.obstacles[0] + 60) {
    return "Rock cleared. Keep rolling to the finish flag.";
  }
  if (nextBarrier && nextBarrier.x - bike.x <= 320) {
    const lift = bike.barrierPassageId === nextBarrier.id
      ? 1
      : getBarrierLift(nextBarrier, gameTime);
    return lift >= nextBarrier.passableLift
      ? "Gate is lifting—tap W to ride through."
      : "Gate is closed—wait for its green opening.";
  }
  if (nextHazard !== undefined && nextHazard - bike.x <= jumpWarningDistance) {
    return "Rock ahead—press Space to jump early.";
  }
  if (tutorialBoosted) return "Bursts add heat. Coast until the bar cools before the next launch.";
  return level.number === 1
    ? "Tap W / ↑ for a short burst to accelerate. Space jumps the rock."
    : `${Math.ceil(Math.max(0, level.timeLimitMs - gameTime) / 1000)} sec. left—pace bursts, cool the engine, and reach the finish.`;
}

function setGameState(nextState, completion = null, failureReason = null) {
  if (nextState === gameState) return;
  if (!ALLOWED_TRANSITIONS[gameState].includes(nextState)) {
    throw new Error(`Invalid game state transition: ${gameState} -> ${nextState}`);
  }

  gameState = nextState;
  input.setEnabled(gameState === GAME_STATES.PLAYING);
  accumulator = 0;
  hud.showState(gameState, completion, failureReason);
  pauseButton.disabled = gameState !== GAME_STATES.PLAYING && gameState !== GAME_STATES.PAUSED;
  pauseButton.setAttribute("aria-pressed", String(gameState === GAME_STATES.PAUSED));
  pauseButton.setAttribute("aria-label", gameState === GAME_STATES.PAUSED ? "Resume game" : "Pause game");
  pauseButton.querySelector("span:last-child").textContent = gameState === GAME_STATES.PAUSED ? "RESUME" : "PAUSE";
  restartButton.disabled = gameState === GAME_STATES.MENU;
}

function startRide() {
  if (![GAME_STATES.MENU, GAME_STATES.LOSE, GAME_STATES.WIN].includes(gameState)) return;
  if (gameState === GAME_STATES.MENU || gameState === GAME_STATES.WIN) selectLevel(1);
  resetRide();
  setGameState(GAME_STATES.PLAYING);
  audio.start();
}

function continueToNextLevel() {
  if (gameState !== GAME_STATES.LEVEL_COMPLETE) return;
  const nextLevel = getNextLevel();
  if (!nextLevel) throw new Error("No next level is configured.");

  selectLevel(nextLevel.number);
  resetRide();
  setGameState(GAME_STATES.PLAYING);
  audio.start();
}

function returnToMenu() {
  if (gameState === GAME_STATES.MENU) {
    hud.showMenu();
    return;
  }
  selectLevel(1);
  resetRide();
  setGameState(GAME_STATES.MENU);
}

function togglePause() {
  if (gameState === GAME_STATES.PLAYING) setGameState(GAME_STATES.PAUSED);
  else if (gameState === GAME_STATES.PAUSED) setGameState(GAME_STATES.PLAYING);
}

function restartRide() {
  if (gameState === GAME_STATES.MENU) return;
  resetRide();
  setGameState(GAME_STATES.PLAYING);
  audio.start();
}

function drawBackground(cameraX) {
  const palette = level.palette;
  const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.72, palette.skyMiddle);
  sky.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  drawClouds(cameraX);

  const sunGlow = ctx.createRadialGradient(760, 104, 8, 760, 104, 86);
  sunGlow.addColorStop(0, palette.sun);
  sunGlow.addColorStop(0.3, palette.sun);
  sunGlow.addColorStop(1, "rgba(255, 246, 202, 0)");
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(760, 104, 86, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = palette.sun;
  ctx.beginPath();
  ctx.arc(760, 104, 28, 0, Math.PI * 2);
  ctx.fill();

  drawRidge(cameraX, 0.16, 312, palette.farRidge, 52, 0.008);
  drawRidge(cameraX, 0.32, 352, palette.nearRidge, 36, 0.012);

  ctx.strokeStyle = "rgba(52, 82, 57, 0.11)";
  ctx.lineWidth = 1;
  for (let x = -((cameraX * 0.35) % 46); x < GAME_WIDTH; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GAME_HEIGHT);
    ctx.stroke();
  }
}

function drawClouds(cameraX) {
  const spacing = 260;
  const offset = (cameraX * 0.08) % spacing;
  ctx.fillStyle = "rgba(255, 255, 245, 0.2)";

  for (let cloud = -1; cloud < 6; cloud += 1) {
    const variation = Math.abs(cloud * 37) % 47;
    const x = cloud * spacing - offset;
    const y = 62 + variation;
    const width = 68 + (Math.abs(cloud * 29) % 34);

    ctx.beginPath();
    ctx.ellipse(x, y, width * 0.52, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(x - width * 0.2, y - 5, width * 0.26, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(x + width * 0.14, y - 7, width * 0.34, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(x + width * 0.42, y, width * 0.27, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRidge(cameraX, parallax, baseY, color, amplitude, frequency) {
  ctx.beginPath();
  ctx.moveTo(0, GAME_HEIGHT);
  for (let screenX = 0; screenX <= GAME_WIDTH; screenX += 8) {
    const worldX = screenX + cameraX * parallax;
    const y = baseY + Math.sin(worldX * frequency) * amplitude
      + Math.sin(worldX * frequency * 0.43 + 2) * amplitude * 0.5;
    ctx.lineTo(screenX, y);
  }
  ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  ctx.beginPath();
  for (let screenX = 0; screenX <= GAME_WIDTH; screenX += 8) {
    const worldX = screenX + cameraX * parallax;
    const y = baseY + Math.sin(worldX * frequency) * amplitude
      + Math.sin(worldX * frequency * 0.43 + 2) * amplitude * 0.5;
    if (screenX === 0) ctx.moveTo(screenX, y);
    else ctx.lineTo(screenX, y);
  }
  ctx.strokeStyle = "rgba(255, 255, 245, 0.16)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawTrail(cameraX) {
  ctx.beginPath();
  ctx.moveTo(0, GAME_HEIGHT);
  const firstWorldX = Math.floor(cameraX / 6) * 6;
  for (let worldX = firstWorldX; worldX <= cameraX + GAME_WIDTH; worldX += 6) {
    ctx.lineTo(worldX, getGroundY(worldX));
  }
  ctx.lineTo(cameraX + GAME_WIDTH, GAME_HEIGHT);
  ctx.closePath();
  ctx.fillStyle = level.palette.trail;
  ctx.fill();

  ctx.beginPath();
  for (let worldX = firstWorldX; worldX <= cameraX + GAME_WIDTH; worldX += 6) {
    const y = getGroundY(worldX);
    if (worldX === firstWorldX) ctx.moveTo(worldX, y);
    else ctx.lineTo(worldX, y);
  }
  ctx.strokeStyle = level.palette.trailEdge;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.beginPath();
  for (let worldX = firstWorldX; worldX <= cameraX + GAME_WIDTH; worldX += 6) {
    const y = getGroundY(worldX) + 8;
    if (worldX === firstWorldX) ctx.moveTo(worldX, y);
    else ctx.lineTo(worldX, y);
  }
  ctx.strokeStyle = "rgba(239, 232, 198, 0.2)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = level.palette.trailMark;
  for (let worldX = Math.floor(cameraX / 130) * 130; worldX < cameraX + GAME_WIDTH; worldX += 130) {
    const ground = getGroundY(worldX);
    ctx.beginPath();
    ctx.ellipse(worldX, ground + 23, 18, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = level.palette.trailMark;
  ctx.lineWidth = 2;
  for (let worldX = Math.floor(cameraX / 112) * 112; worldX < cameraX + GAME_WIDTH; worldX += 112) {
    const ground = getGroundY(worldX);
    ctx.beginPath();
    ctx.moveTo(worldX + 39, ground + 38);
    ctx.lineTo(worldX + 53, ground + 35);
    ctx.moveTo(worldX + 70, ground + 56);
    ctx.lineTo(worldX + 78, ground + 54);
    ctx.stroke();
  }

  level.obstacles.forEach((worldX) => {
    if (worldX < cameraX - 40 || worldX > cameraX + GAME_WIDTH + 40) return;
    const x = worldX;
    const y = getGroundY(worldX);
    ctx.fillStyle = level.palette.rock;
    ctx.beginPath();
    ctx.moveTo(x - 15, y);
    ctx.lineTo(x - 9, y - 19);
    ctx.lineTo(x + 2, y - 24);
    ctx.lineTo(x + 17, y - 9);
    ctx.lineTo(x + 19, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = level.palette.rockHighlight;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 17);
    ctx.lineTo(x + 2, y - 22);
    ctx.lineTo(x + 7, y - 16);
    ctx.closePath();
    ctx.fill();
  });
  drawBarriers(cameraX);
  drawFinishMarker(cameraX);
}

function drawBarriers(cameraX) {
  (level.barriers || []).forEach((barrier) => {
    if (barrier.x < cameraX - 40 || barrier.x > cameraX + GAME_WIDTH + 40) return;

    const lift = bike.barrierPassageId === barrier.id
      ? 1
      : getBarrierLift(barrier, gameTime);
    const open = lift >= barrier.passableLift;
    const ground = getGroundY(barrier.x);
    const bottom = ground - lift * barrier.liftDistance;
    const top = bottom - barrier.height;

    ctx.save();
    ctx.fillStyle = level.palette.trailEdge;
    ctx.fillRect(barrier.x - 20, ground - 22, 40, 22);
    ctx.fillRect(barrier.x + 14, ground - 166, 9, 144);

    ctx.fillStyle = open ? "#8fbf79" : "#dc7858";
    ctx.fillRect(barrier.x - barrier.width / 2, top, barrier.width, barrier.height);
    ctx.fillStyle = "#f8edcc";
    for (let stripe = 0; stripe < 6; stripe += 1) {
      ctx.fillRect(barrier.x - barrier.width / 2, top + stripe * 30 + 4, barrier.width, 12);
    }

    ctx.beginPath();
    ctx.arc(barrier.x, ground - 212, 7, 0, Math.PI * 2);
    ctx.fillStyle = open ? "#b9ed85" : "#f08c68";
    ctx.fill();
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = "#26392f";
    ctx.fillText(open ? "OPEN" : "CLOSED", barrier.x + 13, ground - 208);
    ctx.restore();
  });
}

function drawFinishMarker(cameraX) {
  const finishX = level.finishX - 80;
  if (finishX < cameraX - 30 || finishX > cameraX + GAME_WIDTH + 30) return;

  const ground = getGroundY(finishX);
  ctx.save();
  ctx.strokeStyle = "#f8edcc";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(finishX, ground);
  ctx.lineTo(finishX, ground - 92);
  ctx.stroke();

  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 5; column += 1) {
      ctx.fillStyle = (row + column) % 2 === 0 ? "#f8edcc" : "#26392f";
      ctx.fillRect(finishX + 2 + column * 8, ground - 90 + row * 8, 8, 8);
    }
  }

  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#26392f";
  ctx.fillText("FINISH", finishX + 22, ground - 96);
  ctx.restore();
}

function update(delta) {
  if (gameState !== GAME_STATES.PLAYING) return;

  gameTime += delta;
  const frameInput = input.read();
  if (frameInput.jump) audio.jump();
  const wasOverheated = bike.overheated;
  const result = updateBike(bike, frameInput, delta, gameTime - delta);
  if (!wasOverheated && bike.overheated) audio.overheat();
  if (result.boostActivated) {
    audio.boost();
    particles.emitBoost(bike.x - 35, bike.y - 10);
    tutorialBoosted = true;
  }
  if (result.crashEvent) {
    particles.emitImpact(result.hazardX, bike.y - 14);
    audio.crash();
  }
  hud.setTrainingTip(trainingTipForBike());
  hud.update(bike, gameTime);

  if (result.crashed) {
    setGameState(GAME_STATES.LOSE, getRideSummary(), "collision");
  } else if (result.finished) {
    audio.levelComplete();
    const completion = getRideSummary();
    setGameState(getNextLevel() ? GAME_STATES.LEVEL_COMPLETE : GAME_STATES.WIN, completion);
  } else if (level.timeLimitMs && gameTime >= level.timeLimitMs) {
    setGameState(GAME_STATES.LOSE, getRideSummary(), "timeout");
  }

  if (
    gameState === GAME_STATES.PLAYING
    && bike.boostRemaining > 0
    && gameTime - boostTrailTimer >= 45
  ) {
    boostTrailTimer = gameTime;
    particles.emitTrail(bike.x - 38, bike.y - 10);
  } else if (gameState === GAME_STATES.PLAYING && bike.velocityX > 2 && gameTime - exhaustTimer > 90) {
    exhaustTimer = gameTime;
    particles.emitExhaust(bike.x - 40, bike.y - 8);
  }
}

function render() {
  const cameraX = Math.max(0, Math.min(level.length - GAME_WIDTH, bike.x - PLAYER_SCREEN_X));

  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  drawBackground(cameraX);
  ctx.save();
  ctx.translate(-cameraX, 0);
  drawTrail(cameraX);
  drawBike(ctx, bike, gameTime);
  ctx.restore();
  ctx.save();
  ctx.translate(-cameraX, 0);
  particles.draw(ctx);
  ctx.restore();
}

function gameLoop(timestamp) {
  const delta = lastFrameTime
    ? Math.min(Math.max(timestamp - lastFrameTime, 0), MAX_FRAME_DELTA)
    : 0;
  lastFrameTime = timestamp;
  if (gameState !== GAME_STATES.PAUSED) particles.update(delta);

  if (gameState === GAME_STATES.PLAYING) {
    accumulator += delta;
    let updateCount = 0;
    while (
      accumulator >= FIXED_STEP
      && updateCount < MAX_UPDATES_PER_FRAME
      && gameState === GAME_STATES.PLAYING
    ) {
      update(FIXED_STEP);
      updateCount += 1;
      if (gameState === GAME_STATES.PLAYING) accumulator -= FIXED_STEP;
      else accumulator = 0;
    }
    if (updateCount === MAX_UPDATES_PER_FRAME && accumulator >= FIXED_STEP) accumulator = 0;
  } else {
    accumulator = 0;
  }

  render();
  animationFrameId = requestAnimationFrame(gameLoop);
}

document.querySelector("#playButton").addEventListener("click", startRide);
document.querySelector("#instructionsButton").addEventListener("click", () => hud.showInstructions());
document.querySelector("#backToMenuButton").addEventListener("click", returnToMenu);
pauseButton.addEventListener("click", togglePause);
restartButton.addEventListener("click", restartRide);
document.querySelector("#statusPrimaryButton").addEventListener("click", () => {
  if (gameState === GAME_STATES.PAUSED) setGameState(GAME_STATES.PLAYING);
  else if (gameState === GAME_STATES.LEVEL_COMPLETE) continueToNextLevel();
  else if (gameState === GAME_STATES.WIN || gameState === GAME_STATES.LOSE) startRide();
});
document.querySelector("#statusMenuButton").addEventListener("click", returnToMenu);
window.addEventListener("keydown", (event) => {
  if (event.code === "Escape" && hud.isInstructionsOpen()) {
    hud.showMenu();
    return;
  }
  if (!event.repeat && event.code === "KeyR" && gameState !== GAME_STATES.MENU) {
    event.preventDefault();
    restartRide();
    return;
  }
  if (
    !event.repeat
    && (event.code === "Escape" || event.code === "KeyP")
    && (gameState === GAME_STATES.PLAYING || gameState === GAME_STATES.PAUSED)
  ) {
    event.preventDefault();
    togglePause();
  }
});

const soundButtons = [
  document.querySelector("#soundToggle"),
  document.querySelector("#menuSoundToggle"),
];

function setSoundEnabled(enabled) {
  const soundEnabled = audio.setEnabled(enabled);
  soundButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(soundEnabled));
    button.querySelector("[data-sound-state]").textContent = soundEnabled ? "ON" : "OFF";
    button.setAttribute(
      "aria-label",
      soundEnabled
        ? "Mute sound effects"
        : audio.available
          ? "Enable sound effects"
          : "Sound effects unavailable",
    );
  });
}

audio.onUnavailable = () => setSoundEnabled(false);
setSoundEnabled(false);
soundButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setSoundEnabled(button.getAttribute("aria-pressed") !== "true");
  });
});
input.onStart = () => {
  if (hud.isInstructionsOpen()) return;
  if (gameState === GAME_STATES.MENU || gameState === GAME_STATES.LOSE || gameState === GAME_STATES.WIN) {
    startRide();
  } else if (gameState === GAME_STATES.PAUSED) {
    setGameState(GAME_STATES.PLAYING);
  } else if (gameState === GAME_STATES.LEVEL_COMPLETE) {
    continueToNextLevel();
  }
};

window.addEventListener("resize", resizeCanvas);
document.addEventListener("visibilitychange", () => {
  lastFrameTime = 0;
  accumulator = 0;
  if (document.hidden) {
    input.clear();
    if (gameState === GAME_STATES.PLAYING) setGameState(GAME_STATES.PAUSED);
  }
});
resizeCanvas();
resetRide();
hud.showState(gameState);
if (!animationFrameId) animationFrameId = requestAnimationFrame(gameLoop);
