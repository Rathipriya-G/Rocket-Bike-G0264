import { createBike, drawBike } from "./bike.js";
import { AudioEffects } from "./audio.js";
import { Hud } from "./hud.js";
import { Input } from "./input.js";
import { getGroundY, updateBike } from "./physics.js";
import { Particles } from "./particles.js";
import { level } from "./levels.js";

const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");
const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;
const input = new Input();
const hud = new Hud();
const particles = new Particles();
const audio = new AudioEffects();
let bike = createBike();
let running = false;
let lastFrame = 0;
let elapsed = 0;
let exhaustTimer = 0;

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
  bike = createBike();
  bike.y = getGroundY(bike.x) - 13;
  particles.clear();
  hud.update(bike);
}

function startRide() {
  if (running) return;
  resetRide();
  running = true;
  hud.hideOverlay();
  audio.start();
}

function drawBackground(cameraX) {
  const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  sky.addColorStop(0, "#bfd3a4");
  sky.addColorStop(0.72, "#e5d6a5");
  sky.addColorStop(1, "#e9c888");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  ctx.fillStyle = "rgba(255, 246, 202, 0.55)";
  ctx.beginPath();
  ctx.arc(760, 104, 39, 0, Math.PI * 2);
  ctx.fill();

  drawRidge(cameraX, 0.16, 312, "#a9bf91", 52, 0.008);
  drawRidge(cameraX, 0.32, 352, "#809a74", 36, 0.012);

  ctx.strokeStyle = "rgba(52, 82, 57, 0.11)";
  ctx.lineWidth = 1;
  for (let x = -((cameraX * 0.35) % 46); x < GAME_WIDTH; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GAME_HEIGHT);
    ctx.stroke();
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
  ctx.fillStyle = "#526b48";
  ctx.fill();

  ctx.beginPath();
  for (let worldX = firstWorldX; worldX <= cameraX + GAME_WIDTH; worldX += 6) {
    const y = getGroundY(worldX);
    if (worldX === firstWorldX) ctx.moveTo(worldX, y);
    else ctx.lineTo(worldX, y);
  }
  ctx.strokeStyle = "#304d38";
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = "rgba(222, 222, 156, 0.4)";
  for (let worldX = Math.floor(cameraX / 130) * 130; worldX < cameraX + GAME_WIDTH; worldX += 130) {
    const ground = getGroundY(worldX);
    ctx.beginPath();
    ctx.ellipse(worldX, ground + 23, 18, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  level.obstacles.forEach((worldX) => {
    if (worldX < cameraX - 40 || worldX > cameraX + GAME_WIDTH + 40) return;
    const x = worldX;
    const y = getGroundY(worldX);
    ctx.fillStyle = "#4a5143";
    ctx.beginPath();
    ctx.moveTo(x - 15, y);
    ctx.lineTo(x - 9, y - 19);
    ctx.lineTo(x + 2, y - 24);
    ctx.lineTo(x + 17, y - 9);
    ctx.lineTo(x + 19, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(234, 224, 172, 0.47)";
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 17);
    ctx.lineTo(x + 2, y - 22);
    ctx.lineTo(x + 7, y - 16);
    ctx.closePath();
    ctx.fill();
  });
}

function render(timestamp) {
  const delta = lastFrame ? Math.min(timestamp - lastFrame, 34) : 16.67;
  lastFrame = timestamp;
  elapsed += delta;
  const cameraX = Math.max(0, Math.min(level.length - GAME_WIDTH, bike.x - 235));

  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  drawBackground(cameraX);
  ctx.save();
  ctx.translate(-cameraX, 0);
  drawTrail(cameraX);
  drawBike(ctx, bike, elapsed);
  ctx.restore();
  particles.update(delta);
  ctx.save();
  ctx.translate(-cameraX, 0);
  particles.draw(ctx);
  ctx.restore();

  if (running) {
    const frameInput = input.read();
    if (frameInput.jump) audio.jump();
    const state = updateBike(bike, frameInput, delta);
    hud.update(bike);
    if (state.crashed) {
      running = false;
      particles.emit(bike.x, bike.y - 14, "#f1a05b", 24);
      audio.crash();
      hud.showOverlay("crashed");
    } else if (state.finished) {
      running = false;
      hud.showOverlay("finished");
    }
  }

  if (running && bike.velocityX > 2 && elapsed - exhaustTimer > 90) {
    exhaustTimer = elapsed;
    particles.emit(bike.x - 40, bike.y - 8, "#f4c267", 2);
  }
  requestAnimationFrame(render);
}

document.querySelector("#playButton").addEventListener("click", startRide);
document.querySelector("#retryButton").addEventListener("click", startRide);
document.querySelector("#instructionsButton").addEventListener("click", () => hud.showInstructions());
document.querySelector("#backToMenuButton").addEventListener("click", () => hud.showMenu());
window.addEventListener("keydown", (event) => {
  if (event.code === "Escape" && hud.isInstructionsOpen()) hud.showMenu();
});

const soundButtons = [
  document.querySelector("#soundToggle"),
  document.querySelector("#menuSoundToggle"),
];

function setSoundEnabled(enabled) {
  soundButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(enabled));
    button.querySelector("[data-sound-state]").textContent = enabled ? "ON" : "OFF";
  });
  audio.setEnabled(enabled);
}

soundButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setSoundEnabled(button.getAttribute("aria-pressed") !== "true");
  });
});
input.onStart = () => {
  if (!hud.isInstructionsOpen()) startRide();
};

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
resetRide();
requestAnimationFrame(render);
