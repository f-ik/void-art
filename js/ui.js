import { getPaletteKeys, getPalette } from './palette.js';

export class UI {
  constructor(engine, modes) {
    this.engine = engine;
    this.modes = modes;
    this.currentModeKey = null;
    this.currentPaletteKey = 'luminous';

    this.initModeTabs();
    this.initPaletteSelector();
    this.initControls();
  }

  initModeTabs() {
    const container = document.getElementById('mode-tabs');
    const modeKeys = Object.keys(this.modes);

    modeKeys.forEach((key, index) => {
      const tab = document.createElement('div');
      tab.className = 'tab';
      tab.textContent = this.modes[key].name;
      tab.addEventListener('click', () => this.switchMode(key));
      container.appendChild(tab);

      if (index === 0) {
        this.switchMode(key);
      }
    });
  }

  switchMode(key) {
    if (this.currentModeKey === key) return;

    // Fade transition
    const canvas = this.engine.canvas;
    canvas.style.transition = 'opacity 0.3s ease';
    canvas.style.opacity = '0';

    setTimeout(() => {
      this.currentModeKey = key;
      const mode = this.modes[key];
      const params = {};

      mode.ModeClass.getParams().forEach(p => {
        params[p.name] = p.default;
      });

      this.engine.setMode(mode.ModeClass, params);
      this.engine.setPalette(getPalette(this.currentPaletteKey).colors);
      this.updateModeTabs();
      this.renderParamControls();

      canvas.style.opacity = '1';
    }, 300);
  }

  updateModeTabs() {
    const tabs = document.querySelectorAll('#mode-tabs .tab');
    const modeKeys = Object.keys(this.modes);
    tabs.forEach((tab, index) => {
      tab.classList.toggle('active', modeKeys[index] === this.currentModeKey);
    });
  }

  initPaletteSelector() {
    const container = document.getElementById('palette-swatches');
    const paletteKeys = getPaletteKeys();

    paletteKeys.forEach((key, index) => {
      const palette = getPalette(key);
      const swatch = document.createElement('div');
      swatch.className = 'swatch';
      swatch.title = palette.name;
      swatch.style.background = `linear-gradient(135deg, ${palette.colors.join(', ')})`;
      swatch.addEventListener('click', () => this.switchPalette(key));
      container.appendChild(swatch);

      if (index === 0) {
        swatch.classList.add('active');
      }
    });
  }

  switchPalette(key) {
    this.currentPaletteKey = key;
    const palette = getPalette(key);
    this.engine.setPalette(palette.colors);

    const swatches = document.querySelectorAll('#palette-swatches .swatch');
    const paletteKeys = getPaletteKeys();
    swatches.forEach((swatch, index) => {
      swatch.classList.toggle('active', paletteKeys[index] === key);
    });
  }

  renderParamControls() {
    const container = document.getElementById('param-controls');
    container.innerHTML = '';

    const mode = this.modes[this.currentModeKey];
    const params = mode.ModeClass.getParams();

    params.forEach(param => {
      const control = document.createElement('div');
      control.className = 'param-control';

      const label = document.createElement('div');
      label.className = 'param-label';
      label.innerHTML = `
        <span>${param.label}</span>
        <span class="param-value" id="value-${param.name}">${param.default}</span>
      `;

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.min = param.min;
      slider.max = param.max;
      slider.step = param.step;
      slider.value = param.default;

      slider.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        this.engine.mode.params[param.name] = value;
        document.getElementById(`value-${param.name}`).textContent = value.toFixed(
          param.step < 0.01 ? 4 : param.step < 1 ? 2 : 0
        );
      });

      control.appendChild(label);
      control.appendChild(slider);
      container.appendChild(control);
    });
  }

  initControls() {
    const playPauseBtn = document.getElementById('play-pause-btn');
    playPauseBtn.addEventListener('click', () => {
      if (this.engine.running) {
        this.engine.pause();
        playPauseBtn.textContent = '▶ Play';
      } else {
        this.engine.start();
        playPauseBtn.textContent = '⏸ Pause';
      }
    });

    const exportBtn = document.getElementById('export-btn');
    exportBtn.addEventListener('click', () => {
      this.engine.export();
    });

    const fullscreenBtn = document.getElementById('fullscreen-btn');
    fullscreenBtn.addEventListener('click', () => {
      document.body.classList.toggle('fullscreen');
      setTimeout(() => this.engine.resize(), 100);
    });
  }
}
