import { Engine } from './engine.js';
import { UI } from './ui.js';
import FlowField from './modes/flow-field.js';
import Attractor from './modes/attractor.js';
import Recursive from './modes/recursive.js';

const canvas = document.getElementById('canvas');
const engine = new Engine(canvas);

const modes = {
  flowField: {
    name: 'Flow Field',
    ModeClass: FlowField
  },
  attractor: {
    name: 'Attractor',
    ModeClass: Attractor
  },
  recursive: {
    name: 'Recursive',
    ModeClass: Recursive
  }
};

const ui = new UI(engine, modes);

engine.step();
