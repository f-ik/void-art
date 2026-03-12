# Void

Browser-based generative art tool. Explore parameter spaces to create unique, evolving visual compositions.

## Features

**3 Generation Modes:**
- **Flow Field** — Perlin noise-driven particle systems with motion trails
- **Attractor** — Strange attractors (Clifford, Lorenz, De Jong) rendered as point clouds
- **Recursive** — Fractal tree/branch structures with geometric accents

**8 Curated Palettes:**
Luminous, Vibrant, Pastel, Monochrome, Warm, Cool, Neon, Earth

**Controls:**
- Real-time parameter sliders (each mode has 5-8 tunable params)
- Palette selector with live preview
- Play/Pause animation
- Export current canvas as PNG
- Fullscreen mode

## How to Run

Open `index.html` in a modern browser. No build step required.

Works best in Chrome, Firefox, Safari, or Edge.

## Architecture

**Vanilla JavaScript** (ES6 modules), **Canvas 2D**, **No dependencies**

```
├── index.html          # Entry point
├── style.css           # Dark theme, responsive layout
└── js/
    ├── main.js         # App initialization
    ├── engine.js       # Canvas manager, animation loop, mode interface
    ├── ui.js           # Parameter controls, mode selector, palette selector
    ├── palette.js      # 8 curated color palettes
    └── modes/
        ├── flow-field.js   # Simplex noise + particle system
        ├── attractor.js    # Strange attractors (3 types)
        └── recursive.js    # Recursive tree structures
```

**Mode Interface:**
Each mode implements `init(params)`, `update(dt)`, `render(ctx)`, `getParams()`, and `onPaletteChange(palette)`.

## Performance

- Targets 60fps on modern hardware
- Canvas compositing for smooth trails
- Efficient particle/point rendering

## Responsive Design

- Desktop: canvas left, parameter panel right
- Mobile/Tablet: canvas full width, panel at bottom
- Touch-friendly sliders

## License

MIT
