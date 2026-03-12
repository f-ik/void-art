import { Mode } from '../engine.js';

// Clifford Attractor: x' = sin(a*y) + c*cos(a*x), y' = sin(b*x) + d*cos(b*y)
class CliffordAttractor {
  constructor(a, b, c, d) {
    this.a = a;
    this.b = b;
    this.c = c;
    this.d = d;
  }

  step(x, y) {
    const nx = Math.sin(this.a * y) + this.c * Math.cos(this.a * x);
    const ny = Math.sin(this.b * x) + this.d * Math.cos(this.b * y);
    return [nx, ny];
  }
}

// Lorenz Attractor (simplified 2D projection)
class LorenzAttractor {
  constructor(sigma = 10, rho = 28, beta = 8/3) {
    this.sigma = sigma;
    this.rho = rho;
    this.beta = beta;
    this.x = 0.1;
    this.y = 0;
    this.z = 0;
    this.dt = 0.005;
  }

  step() {
    const dx = this.sigma * (this.y - this.x);
    const dy = this.x * (this.rho - this.z) - this.y;
    const dz = this.x * this.y - this.beta * this.z;

    this.x += dx * this.dt;
    this.y += dy * this.dt;
    this.z += dz * this.dt;

    return [this.x, this.z]; // Project to XZ plane for 2D visualization
  }
}

// De Jong Attractor: x' = sin(a*y) - cos(b*x), y' = sin(c*x) - cos(d*y)
class DeJongAttractor {
  constructor(a, b, c, d) {
    this.a = a;
    this.b = b;
    this.c = c;
    this.d = d;
  }

  step(x, y) {
    const nx = Math.sin(this.a * y) - Math.cos(this.b * x);
    const ny = Math.sin(this.c * x) - Math.cos(this.d * y);
    return [nx, ny];
  }
}

export default class Attractor extends Mode {
  static getParams() {
    return [
      { name: 'attractorType', label: 'Attractor', min: 0, max: 2, default: 0, step: 1 },
      { name: 'a', label: 'Coefficient A', min: -3, max: 3, default: -1.4, step: 0.1 },
      { name: 'b', label: 'Coefficient B', min: -3, max: 3, default: 1.6, step: 0.1 },
      { name: 'c', label: 'Coefficient C', min: -3, max: 3, default: 1.0, step: 0.1 },
      { name: 'd', label: 'Coefficient D', min: -3, max: 3, default: 0.7, step: 0.1 },
      { name: 'pointCount', label: 'Points/Frame', min: 10, max: 1000, default: 200, step: 10 },
      { name: 'pointSize', label: 'Point Size', min: 0.5, max: 4, default: 1.5, step: 0.5 },
      { name: 'speed', label: 'Speed', min: 0.1, max: 5, default: 1, step: 0.1 }
    ];
  }

  init(params) {
    this.points = [];
    this.x = 0.1;
    this.y = 0.1;
    this.scale = Math.min(this.engine.width, this.engine.height) * 0.15;
    this.centerX = this.engine.width / 2;
    this.centerY = this.engine.height / 2;

    this.updateAttractor();
    this.engine.clear();
  }

  updateAttractor() {
    const { attractorType, a, b, c, d } = this.params;
    const type = Math.round(attractorType);

    if (type === 0) {
      this.attractor = new CliffordAttractor(a, b, c, d);
      this.attractorName = 'Clifford';
    } else if (type === 1) {
      this.attractor = new LorenzAttractor();
      this.attractorName = 'Lorenz';
    } else {
      this.attractor = new DeJongAttractor(a, b, c, d);
      this.attractorName = 'De Jong';
    }
  }

  update(dt) {
    const { pointCount, speed } = this.params;
    const iterations = Math.floor(pointCount * speed);

    // Check if attractor params changed
    const type = Math.round(this.params.attractorType);
    if (type === 0 && this.attractorName !== 'Clifford') this.updateAttractor();
    else if (type === 1 && this.attractorName !== 'Lorenz') this.updateAttractor();
    else if (type === 2 && this.attractorName !== 'De Jong') this.updateAttractor();

    const palette = this.engine.palette || ['rgb(165, 180, 252)', 'rgb(192, 132, 252)', 'rgb(251, 191, 36)'];

    for (let i = 0; i < iterations; i++) {
      let nx, ny;

      if (this.attractorName === 'Lorenz') {
        [nx, ny] = this.attractor.step();
      } else {
        [nx, ny] = this.attractor.step(this.x, this.y);
        this.x = nx;
        this.y = ny;
      }

      const screenX = this.centerX + nx * this.scale;
      const screenY = this.centerY + ny * this.scale;

      // Color based on position for variety
      const colorIndex = Math.floor((Math.abs(nx) + Math.abs(ny)) * 1.5) % palette.length;

      this.points.push({
        x: screenX,
        y: screenY,
        color: palette[colorIndex],
        age: 0
      });
    }

    // Age and fade points
    this.points = this.points.filter(p => {
      p.age += dt;
      return p.age < 30; // Keep points for 30 seconds
    });
  }

  render(ctx) {
    // Subtle fade for trails
    ctx.fillStyle = 'rgba(10, 10, 10, 0.01)';
    ctx.fillRect(0, 0, this.engine.width, this.engine.height);

    const { pointSize } = this.params;

    // Draw accumulated points
    for (const p of this.points) {
      const alpha = Math.max(0.1, 1 - p.age / 30);
      ctx.fillStyle = p.color.replace(')', `, ${alpha * 0.6})`).replace('rgb', 'rgba');
      ctx.beginPath();
      ctx.arc(p.x, p.y, pointSize, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  onPaletteChange(palette) {
    // Recolor existing points gradually
    for (const p of this.points) {
      const colorIndex = Math.floor(Math.random() * palette.length);
      p.color = palette[colorIndex];
    }
  }
}
