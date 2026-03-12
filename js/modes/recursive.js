import { Mode } from '../engine.js';

export default class Recursive extends Mode {
  static getParams() {
    return [
      { name: 'depth', label: 'Recursion Depth', min: 1, max: 12, default: 8, step: 1 },
      { name: 'angleSpread', label: 'Angle Spread', min: 10, max: 90, default: 25, step: 5 },
      { name: 'scaleFactor', label: 'Scale Factor', min: 0.4, max: 0.9, default: 0.67, step: 0.01 },
      { name: 'branchCount', label: 'Branches', min: 2, max: 5, default: 2, step: 1 },
      { name: 'lineWeight', label: 'Line Weight', min: 0.5, max: 4, default: 1.5, step: 0.5 },
      { name: 'rotation', label: 'Rotation', min: 0, max: 360, default: 0, step: 5 }
    ];
  }

  init(params) {
    this.time = 0;
    this.engine.clear();
  }

  update(dt) {
    this.time += dt * 0.3;
  }

  render(ctx) {
    this.engine.clear();

    const { depth, angleSpread, scaleFactor, branchCount, lineWeight, rotation } = this.params;
    const palette = this.engine.palette || ['rgb(165, 180, 252)', 'rgb(192, 132, 252)', 'rgb(251, 191, 36)'];

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Draw multiple trees in a pattern
    const count = 5;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = Math.min(this.engine.width, this.engine.height) * 0.25;
      const x = this.engine.width / 2 + Math.cos(angle) * radius;
      const y = this.engine.height / 2 + Math.sin(angle) * radius;

      const startAngle = -Math.PI / 2 + (rotation * Math.PI / 180) + this.time;
      const startLength = Math.min(this.engine.width, this.engine.height) * 0.12;

      this.drawBranch(
        ctx,
        x,
        y,
        startAngle,
        startLength,
        depth,
        angleSpread * Math.PI / 180,
        scaleFactor,
        Math.round(branchCount),
        lineWeight,
        palette,
        0
      );
    }
  }

  drawBranch(ctx, x, y, angle, length, depth, spread, scale, branches, weight, palette, level) {
    if (depth <= 0 || length < 1) return;

    const x2 = x + Math.cos(angle) * length;
    const y2 = y + Math.sin(angle) * length;

    // Color based on depth
    const colorIndex = level % palette.length;
    const alpha = 0.3 + (depth / 12) * 0.7;
    ctx.strokeStyle = palette[colorIndex].replace(')', `, ${alpha})`).replace('rgb', 'rgba');
    ctx.lineWidth = weight * (depth / 12);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Recursively draw branches
    for (let i = 0; i < branches; i++) {
      const branchAngle = angle + spread * (i - (branches - 1) / 2);
      this.drawBranch(
        ctx,
        x2,
        y2,
        branchAngle,
        length * scale,
        depth - 1,
        spread,
        scale,
        branches,
        weight,
        palette,
        level + 1
      );
    }

    // Add geometric accent at branch points
    if (depth > 8) {
      ctx.fillStyle = palette[colorIndex].replace(')', `, ${alpha * 0.5})`).replace('rgb', 'rgba');
      ctx.beginPath();
      ctx.arc(x2, y2, weight * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  onPaletteChange(palette) {
    // Will be used in next render
  }
}
