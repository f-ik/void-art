import { Mode } from '../engine.js';

// Simplex noise implementation (public domain)
class SimplexNoise {
  constructor() {
    this.grad3 = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
    this.p = [];
    for (let i = 0; i < 256; i++) this.p[i] = Math.floor(Math.random() * 256);
    this.perm = [];
    for (let i = 0; i < 512; i++) this.perm[i] = this.p[i & 255];
  }

  dot(g, x, y) {
    return g[0] * x + g[1] * y;
  }

  noise(xin, yin) {
    const F2 = 0.5 * (Math.sqrt(3.0) - 1.0);
    const s = (xin + yin) * F2;
    const i = Math.floor(xin + s);
    const j = Math.floor(yin + s);
    const G2 = (3.0 - Math.sqrt(3.0)) / 6.0;
    const t = (i + j) * G2;
    const X0 = i - t;
    const Y0 = j - t;
    const x0 = xin - X0;
    const y0 = yin - Y0;
    let i1, j1;
    if (x0 > y0) { i1 = 1; j1 = 0; }
    else { i1 = 0; j1 = 1; }
    const x1 = x0 - i1 + G2;
    const y1 = y0 - j1 + G2;
    const x2 = x0 - 1.0 + 2.0 * G2;
    const y2 = y0 - 1.0 + 2.0 * G2;
    const ii = i & 255;
    const jj = j & 255;
    const gi0 = this.perm[ii + this.perm[jj]] % 12;
    const gi1 = this.perm[ii + i1 + this.perm[jj + j1]] % 12;
    const gi2 = this.perm[ii + 1 + this.perm[jj + 1]] % 12;
    let t0 = 0.5 - x0 * x0 - y0 * y0;
    let n0, n1, n2;
    if (t0 < 0) n0 = 0.0;
    else {
      t0 *= t0;
      n0 = t0 * t0 * this.dot(this.grad3[gi0], x0, y0);
    }
    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 < 0) n1 = 0.0;
    else {
      t1 *= t1;
      n1 = t1 * t1 * this.dot(this.grad3[gi1], x1, y1);
    }
    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 < 0) n2 = 0.0;
    else {
      t2 *= t2;
      n2 = t2 * t2 * this.dot(this.grad3[gi2], x2, y2);
    }
    return 70.0 * (n0 + n1 + n2);
  }
}

class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.prevX = x;
    this.prevY = y;
    this.vx = 0;
    this.vy = 0;
    this.color = color;
    this.life = 1.0;
  }

  update(field, noiseScale, speed, decay, width, height) {
    // Get flow direction from noise field
    const nx = this.x * noiseScale;
    const ny = this.y * noiseScale;
    const angle = field.noise(nx, ny) * Math.PI * 2;

    // Apply flow force
    const force = 0.3;
    this.vx += Math.cos(angle) * force * speed;
    this.vy += Math.sin(angle) * force * speed;

    // Damping
    this.vx *= 0.95;
    this.vy *= 0.95;

    // Update position
    this.prevX = this.x;
    this.prevY = this.y;
    this.x += this.vx;
    this.y += this.vy;

    // Decay
    this.life *= decay;

    // Wrap around edges
    if (this.x < 0) this.x = width;
    if (this.x > width) this.x = 0;
    if (this.y < 0) this.y = height;
    if (this.y > height) this.y = 0;
  }

  render(ctx, traceOpacity) {
    const alpha = this.life * traceOpacity;
    ctx.strokeStyle = this.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(this.prevX, this.prevY);
    ctx.lineTo(this.x, this.y);
    ctx.stroke();
  }
}

export default class FlowField extends Mode {
  static getParams() {
    return [
      { name: 'particleCount', label: 'Particles', min: 100, max: 5000, default: 2000, step: 100 },
      { name: 'noiseScale', label: 'Noise Scale', min: 0.0001, max: 0.01, default: 0.003, step: 0.0001 },
      { name: 'noiseSpeed', label: 'Flow Speed', min: 0, max: 2, default: 0.3, step: 0.1 },
      { name: 'traceLength', label: 'Trace Decay', min: 0.9, max: 0.999, default: 0.98, step: 0.001 },
      { name: 'traceOpacity', label: 'Trace Alpha', min: 0.1, max: 1, default: 0.3, step: 0.05 }
    ];
  }

  init(params) {
    this.noise = new SimplexNoise();
    this.noiseOffset = 0;
    this.particles = [];

    const palette = this.engine.palette || ['rgb(165, 180, 252)', 'rgb(192, 132, 252)', 'rgb(251, 191, 36)'];
    const count = params.particleCount || 2000;

    for (let i = 0; i < count; i++) {
      const x = Math.random() * this.engine.width;
      const y = Math.random() * this.engine.height;
      const color = palette[Math.floor(Math.random() * palette.length)];
      this.particles.push(new Particle(x, y, color));
    }

    // Clear with fade overlay for trails
    this.engine.clear();
  }

  update(dt) {
    const { noiseScale, noiseSpeed, traceLength } = this.params;
    this.noiseOffset += dt * noiseSpeed;

    for (const p of this.particles) {
      p.update(this.noise, noiseScale, 1.0, traceLength, this.engine.width, this.engine.height);

      // Respawn dead particles
      if (p.life < 0.01) {
        p.x = Math.random() * this.engine.width;
        p.y = Math.random() * this.engine.height;
        p.life = 1.0;
      }
    }
  }

  render(ctx) {
    // Fade previous frame for trail effect
    ctx.fillStyle = 'rgba(10, 10, 10, 0.05)';
    ctx.fillRect(0, 0, this.engine.width, this.engine.height);

    // Draw particles
    const { traceOpacity } = this.params;
    for (const p of this.particles) {
      p.render(ctx, traceOpacity);
    }
  }

  onPaletteChange(palette) {
    for (const p of this.particles) {
      p.color = palette[Math.floor(Math.random() * palette.length)];
    }
  }
}
