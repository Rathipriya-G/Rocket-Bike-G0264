export function createBike() {
  return {
    x: 90,
    y: 0,
    velocityX: 0,
    velocityY: 0,
    angle: 0,
    heat: 0,
    overheated: false,
    grounded: true,
    crashed: false,
    jumpBuffer: 0,
  };
}

export function drawBike(ctx, bike, time) {
  ctx.save();
  ctx.translate(bike.x, bike.y);
  ctx.rotate(bike.angle);

  const wheelRadius = 13;
  const rear = -25;
  const front = 25;

  ctx.lineWidth = 3;
  ctx.strokeStyle = "#18241c";
  ctx.fillStyle = "#d5f17e";
  [rear, front].forEach((wheelX) => {
    ctx.beginPath();
    ctx.arc(wheelX, 0, wheelRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#17231c";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#d7e7c2";
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(wheelX, 0, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#c5f36b";
    ctx.fill();
  });

  ctx.beginPath();
  ctx.moveTo(rear, -2);
  ctx.lineTo(-8, -23);
  ctx.lineTo(front, -2);
  ctx.lineTo(-10, -1);
  ctx.lineTo(rear, -2);
  ctx.moveTo(-8, -23);
  ctx.lineTo(-4, 1);
  ctx.moveTo(-8, -23);
  ctx.lineTo(7, -22);
  ctx.lineTo(front, -2);
  ctx.strokeStyle = "#18241c";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-14, -27);
  ctx.lineTo(-3, -27);
  ctx.moveTo(7, -22);
  ctx.lineTo(14, -27);
  ctx.strokeStyle = "#18241c";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#e88c53";
  ctx.beginPath();
  ctx.ellipse(-4, -38, 7, 9, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#26352a";
  ctx.beginPath();
  ctx.arc(-3, -50, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d8f16f";
  ctx.beginPath();
  ctx.arc(-3, -51, 7, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4edd8";
  ctx.fillRect(2, -51, 5, 2);

  ctx.fillStyle = "#f3ca69";
  ctx.beginPath();
  ctx.moveTo(rear - 6, -7);
  ctx.lineTo(rear - 23 - Math.sin(time * 0.035) * 5, -10);
  ctx.lineTo(rear - 6, -13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
