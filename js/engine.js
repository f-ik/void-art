export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.mode = null;
    this.running = true;
    this.lastTime = 0;
    this.palette = null;

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    if (this.mode) {
      this.mode.init(this.mode.params);
    }
  }

  setMode(ModeClass, params = {}) {
    this.mode = new ModeClass(this);
    this.mode.params = params;
    this.clear();
    this.mode.init(params);
  }

  setPalette(palette) {
    this.palette = palette;
    if (this.mode && this.mode.onPaletteChange) {
      this.mode.onPaletteChange(palette);
    }
  }

  clear() {
    this.ctx.fillStyle = '#0a0a0a';
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  start() {
    this.running = true;
  }

  pause() {
    this.running = false;
  }

  step(time = 0) {
    const dt = this.lastTime ? (time - this.lastTime) / 1000 : 0;
    this.lastTime = time;

    if (this.running && this.mode) {
      this.mode.update(dt);
      this.mode.render(this.ctx);
    }

    requestAnimationFrame((t) => this.step(t));
  }

  export() {
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const modeName = this.mode.constructor.name.toLowerCase();
    link.download = `void-${modeName}-${timestamp}.png`;
    link.href = this.canvas.toDataURL();
    link.click();
  }
}

// Mode interface (all modes must implement these methods)
export class Mode {
  constructor(engine) {
    this.engine = engine;
    this.params = {};
  }

  // Called when mode is activated or canvas resizes
  init(params) {}

  // Called every frame with delta time in seconds
  update(dt) {}

  // Called every frame to draw
  render(ctx) {}

  // Return parameter definitions
  static getParams() {
    return [];
  }

  // Optional: called when palette changes
  onPaletteChange(palette) {}
}
