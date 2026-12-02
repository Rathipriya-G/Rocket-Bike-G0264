export class Particles {
  constructor() {
    this.items = [];
  }

  emit(x, y, color, count = 1) {
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.6 + Math.random() * 2.4;
      this.items.push({
        x,
        y,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        life: 22 + Math.random() * 22,
        size: 2 + Math.random() * 3,
        color,
      });
    }
  }

  update(delta) {
    const step = Math.min(delta / 16.67, 2);
    this.items = this.items.filter((particle) => particle.life > 0);
    this.items.forEach((particle) => {
      particle.x += particle.velocityX * step;
      particle.y += particle.velocityY * step;
      particle.velocityY += 0.035 * step;
      particle.life -= step;
    });
  }

  draw(ctx) {
    this.items.forEach((particle) => {
      ctx.globalAlpha = Math.min(1, particle.life / 16);
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  clear() {
    this.items = [];
  }
}
