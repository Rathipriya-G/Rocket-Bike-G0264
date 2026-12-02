import { PLAYER_START_X } from "./levels.js";

export function createBike() {
  return {
    x: PLAYER_START_X,
    y: 0,
    velocityX: 0,
    velocityY: 0,
    angle: 0,
    heat: 0,
    overheated: false,
    boostRemaining: 0,
    boostCooldown: 0,
    barrierPassageId: null,
    grounded: true,
    crashed: false,
    jumpBuffer: 0,
  };
}

function drawWheel(ctx, x, spin) {
  ctx.save();
  ctx.translate(x, 0);
  ctx.rotate(spin);

  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#17231c";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#f4edcf";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
  ctx.strokeStyle = "#91a78a";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.strokeStyle = "#c6d6b7";
  ctx.lineWidth = 1;
  for (let spoke = 0; spoke < 6; spoke += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(9, 0);
    ctx.stroke();
    ctx.rotate(Math.PI / 3);
  }

  ctx.beginPath();
  ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
  ctx.fillStyle = "#f3ca69";
  ctx.fill();
  ctx.strokeStyle = "#17231c";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function drawBike(ctx, bike, time) {
  const rear = -25;
  const front = 25;
  const wheelSpin = bike.x / 13;
  const riderBob = bike.grounded && bike.velocityX > 0.5
    ? Math.sin(time * 0.012) * 0.8
    : 0;
  const flameLength = bike.boostRemaining > 0
    ? 19 + (Math.sin(time * 0.06) + 1) * 5 + bike.velocityX * 0.25
    : 0;
  const nozzleX = rear - 16;

  ctx.save();
  ctx.translate(bike.x, bike.y);
  ctx.rotate(bike.angle);
  ctx.scale(1.25, 1.25);
  ctx.translate(0, -2.6);

  if (flameLength > 0) {
    const flamePulse = 0.88 + (Math.sin(time * 0.075) + 1) * 0.08;
    const outerFlame = ctx.createLinearGradient(nozzleX, -10, nozzleX - flameLength, -10);
    outerFlame.addColorStop(0, "#fff4d2");
    outerFlame.addColorStop(0.28, "#ffd76a");
    outerFlame.addColorStop(0.72, "#f06b3d");
    outerFlame.addColorStop(1, "rgba(240, 107, 61, 0)");

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = flamePulse;
    ctx.shadowColor = "#ff9a4a";
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.moveTo(nozzleX, -7);
    ctx.quadraticCurveTo(nozzleX - flameLength * 0.62, -5, nozzleX - flameLength, -10);
    ctx.quadraticCurveTo(nozzleX - flameLength * 0.62, -15, nozzleX, -15);
    ctx.closePath();
    ctx.fillStyle = outerFlame;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(nozzleX, -9);
    ctx.quadraticCurveTo(nozzleX - flameLength * 0.52, -8, nozzleX - flameLength * 0.72, -10);
    ctx.quadraticCurveTo(nozzleX - flameLength * 0.52, -12, nozzleX, -13);
    ctx.closePath();
    ctx.fillStyle = "#ffd76a";
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(nozzleX, -10);
    ctx.quadraticCurveTo(nozzleX - flameLength * 0.3, -9, nozzleX - flameLength * 0.42, -10);
    ctx.quadraticCurveTo(nozzleX - flameLength * 0.3, -11, nozzleX, -12);
    ctx.closePath();
    ctx.fillStyle = "#fff4d2";
    ctx.fill();
    ctx.restore();
  }

  drawWheel(ctx, rear, wheelSpin);
  drawWheel(ctx, front, wheelSpin);

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(rear, -1);
  ctx.lineTo(-14, -24);
  ctx.lineTo(5, -22);
  ctx.lineTo(front, -1);
  ctx.lineTo(-3, -4);
  ctx.lineTo(-14, -24);
  ctx.moveTo(-3, -4);
  ctx.lineTo(5, -22);
  ctx.strokeStyle = "#17231c";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = "#d5e0bb";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(-3, -9, 9, 6, -0.2, 0, Math.PI * 2);
  ctx.fillStyle = "#314a3a";
  ctx.fill();
  ctx.strokeStyle = "#17231c";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-3, -9, 3, 0, Math.PI * 2);
  ctx.fillStyle = "#f3ca69";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(rear - 2, -12);
  ctx.lineTo(rear - 9, -13);
  ctx.lineTo(rear - 8, -16);
  ctx.lineTo(rear + 1, -16);
  ctx.closePath();
  ctx.fillStyle = "#a8b7a0";
  ctx.fill();
  ctx.strokeStyle = "#17231c";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-28, -10);
  ctx.lineTo(-23, -20);
  ctx.lineTo(-11, -25);
  ctx.lineTo(2, -26);
  ctx.lineTo(12, -22);
  ctx.lineTo(25, -17);
  ctx.lineTo(35, -17);
  ctx.lineTo(28, -9);
  ctx.lineTo(15, -7);
  ctx.lineTo(5, -11);
  ctx.lineTo(-10, -8);
  ctx.lineTo(-24, -8);
  ctx.closePath();
  ctx.fillStyle = "#e86f50";
  ctx.fill();
  ctx.strokeStyle = "#17231c";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-19, -11);
  ctx.lineTo(-7, -15);
  ctx.lineTo(7, -13);
  ctx.lineTo(22, -11);
  ctx.lineTo(16, -8);
  ctx.lineTo(5, -8);
  ctx.lineTo(-4, -6);
  ctx.lineTo(-16, -7);
  ctx.closePath();
  ctx.fillStyle = "#77c5b0";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-7, -22);
  ctx.lineTo(1, -24);
  ctx.lineTo(10, -20);
  ctx.lineTo(15, -17);
  ctx.lineTo(4, -17);
  ctx.lineTo(-4, -19);
  ctx.closePath();
  ctx.fillStyle = "#f3ca69";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(23, -18);
  ctx.lineTo(34, -17);
  ctx.lineTo(28, -12);
  ctx.lineTo(22, -13);
  ctx.closePath();
  ctx.fillStyle = "#f8edcc";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(31, -15, 2, 1.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#fff9db";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-20, -27);
  ctx.lineTo(-8, -29);
  ctx.lineTo(1, -26);
  ctx.lineTo(-4, -24);
  ctx.lineTo(-17, -24);
  ctx.closePath();
  ctx.fillStyle = "#26392f";
  ctx.fill();
  ctx.strokeStyle = "#17231c";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-12, -6);
  ctx.lineTo(-10, -3);
  ctx.moveTo(1, -6);
  ctx.lineTo(4, -3);
  ctx.strokeStyle = "#17231c";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.translate(0, riderBob);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  ctx.moveTo(-7, -28);
  ctx.lineTo(-17, -20);
  ctx.lineTo(-10, -15);
  ctx.lineTo(0, -20);
  ctx.lineTo(5, -28);
  ctx.closePath();
  ctx.fillStyle = "#30483a";
  ctx.fill();
  ctx.strokeStyle = "#17231c";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-11, -16, 5, 2.5, 0.5, 0, Math.PI * 2);
  ctx.fillStyle = "#f4edcf";
  ctx.fill();
  ctx.strokeStyle = "#17231c";
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-8, -29);
  ctx.lineTo(-10, -38);
  ctx.lineTo(-5, -46);
  ctx.lineTo(7, -45);
  ctx.lineTo(14, -38);
  ctx.lineTo(10, -29);
  ctx.lineTo(2, -24);
  ctx.closePath();
  ctx.fillStyle = "#438b79";
  ctx.fill();
  ctx.strokeStyle = "#17231c";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-5, -42);
  ctx.lineTo(4, -39);
  ctx.lineTo(10, -33);
  ctx.strokeStyle = "#f3ca69";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(5, -40);
  ctx.lineTo(16, -36);
  ctx.lineTo(25, -28);
  ctx.strokeStyle = "#17231c";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(5, -40);
  ctx.lineTo(16, -36);
  ctx.lineTo(25, -28);
  ctx.strokeStyle = "#f4edcf";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(26, -27, 3, 0, Math.PI * 2);
  ctx.fillStyle = "#26392f";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-6, -56);
  ctx.lineTo(-4, -61);
  ctx.lineTo(3, -63);
  ctx.lineTo(10, -60);
  ctx.lineTo(13, -55);
  ctx.lineTo(10, -51);
  ctx.lineTo(2, -49);
  ctx.lineTo(-4, -51);
  ctx.closePath();
  ctx.fillStyle = "#f3ca69";
  ctx.fill();
  ctx.strokeStyle = "#17231c";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6, -57);
  ctx.lineTo(11, -57);
  ctx.quadraticCurveTo(13, -57, 13, -55);
  ctx.quadraticCurveTo(13, -53, 11, -53);
  ctx.lineTo(6, -53);
  ctx.closePath();
  ctx.fillStyle = "#263d3b";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-3, -59);
  ctx.lineTo(3, -61);
  ctx.strokeStyle = "#e86f50";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();

  ctx.fillStyle = "#26392f";
  ctx.font = "bold 5px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("RB", 11, -10);
  ctx.restore();
}
