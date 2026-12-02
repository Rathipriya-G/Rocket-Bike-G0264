const REFERENCE_FRAME_MS = 1000 / 60;
const MAX_PARTICLES = 180;
const MAX_RINGS = 3;
const PARTICLE_PROFILES = {
  boost: {
    direction: null,
    spread: Math.PI * 2,
    minSpeed: 0.9,
    maxSpeed: 3.2,
    minLife: 18,
    maxLife: 32,
    minSize: 2,
    maxSize: 4.5,
    gravity: 0.018,
    drag: 0.97,
    shape: "spark",
  },
  trail: {
    direction: Math.PI,
    spread: 0.4,
    minSpeed: 0.7,
    maxSpeed: 2.3,
    minLife: 16,
    maxLife: 28,
    minSize: 2,
    maxSize: 3.6,
    gravity: 0,
    drag: 0.95,
    shape: "streak",
  },
  exhaust: {
    direction: Math.PI,
    spread: 0.5,
    minSpeed: 0.25,
    maxSpeed: 1.1,
    minLife: 10,
    maxLife: 18,
    minSize: 1.2,
    maxSize: 2.4,
    gravity: -0.012,
    drag: 0.94,
    shape: "dot",
  },
  impact: {
    direction: null,
    spread: Math.PI * 2,
    minSpeed: 1.2,
    maxSpeed: 4,
    minLife: 20,
    maxLife: 38,
    minSize: 2,
    maxSize: 4.5,
    gravity: 0.045,
    drag: 0.97,
    shape: "spark",
  },
};

export class Particles {
  constructor() {
    this.items = [];
    this.rings = [];
  }

  emitBoost(x, y) {
    this.emit(x, y, ["#fff4d2", "#ffd76a", "#ff8e4a"], 12, "boost");
  }

  emitTrail(x, y) {
    this.emit(x, y, ["#ffd76a", "#ff9f4b", "#f06b3d"], 4, "trail");
  }

  emitExhaust(x, y) {
    this.emit(x, y, ["#f4c267", "#ffd76a"], 2, "exhaust");
  }

  emitImpact(x, y) {
    this.emit(x, y, ["#fff4d2", "#ffd76a", "#f1a05b", "#ff756b"], 28, "impact");
    if (this.rings.length >= MAX_RINGS) this.rings.shift();
    this.rings.push({ x, y, radius: 5, growth: 2.7, life: 22, maxLife: 22 });
  }

  emit(x, y, colors, count, profileName) {
    const profile = PARTICLE_PROFILES[profileName];
    const available = Math.min(count, MAX_PARTICLES - this.items.length);
    for (let index = 0; index < available; index += 1) {
      const direction = profile.direction === null
        ? Math.random() * Math.PI * 2
        : profile.direction + (Math.random() - 0.5) * profile.spread;
      const speed = profile.minSpeed + Math.random() * (profile.maxSpeed - profile.minSpeed);
      const life = profile.minLife + Math.random() * (profile.maxLife - profile.minLife);
      const size = profile.minSize + Math.random() * (profile.maxSize - profile.minSize);
      this.items.push({
        x,
        y,
        velocityX: Math.cos(direction) * speed,
        velocityY: Math.sin(direction) * speed,
        gravity: profile.gravity,
        drag: profile.drag,
        life,
        maxLife: life,
        size,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: profile.shape,
      });
    }
  }

  update(delta) {
    const step = Math.min(Math.max(0, delta) / REFERENCE_FRAME_MS, 6);
    let writeIndex = 0;
    for (let index = 0; index < this.items.length; index += 1) {
      const particle = this.items[index];
      particle.life -= step;
      if (particle.life <= 0) continue;
      particle.x += particle.velocityX * step;
      particle.y += particle.velocityY * step;
      const damping = Math.pow(particle.drag, step);
      particle.velocityX *= damping;
      particle.velocityY = particle.velocityY * damping + particle.gravity * step;
      this.items[writeIndex] = particle;
      writeIndex += 1;
    }
    this.items.length = writeIndex;

    writeIndex = 0;
    for (let index = 0; index < this.rings.length; index += 1) {
      const ring = this.rings[index];
      ring.life -= step;
      if (ring.life <= 0) continue;
      ring.radius += ring.growth * step;
      this.rings[writeIndex] = ring;
      writeIndex += 1;
    }
    this.rings.length = writeIndex;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const particle of this.items) {
      const fade = Math.min(1, particle.life / particle.maxLife);
      ctx.globalAlpha = fade * 0.85;
      if (particle.shape === "streak" || particle.shape === "spark") {
        const trailLength = particle.shape === "spark" ? 1.8 : 2.8;
        ctx.strokeStyle = particle.color;
        ctx.lineWidth = Math.max(0.7, particle.size * fade);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(
          particle.x - particle.velocityX * trailLength,
          particle.y - particle.velocityY * trailLength,
        );
        ctx.stroke();
      } else {
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * (0.4 + fade * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (const ring of this.rings) {
      ctx.globalAlpha = Math.min(1, ring.life / ring.maxLife) * 0.8;
      ctx.strokeStyle = "#fff0bf";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  clear() {
    this.items = [];
    this.rings = [];
  }
}
