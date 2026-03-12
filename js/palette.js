export const palettes = {
  luminous: {
    name: 'Luminous',
    colors: ['rgb(165, 180, 252)', 'rgb(192, 132, 252)', 'rgb(251, 191, 36)', 'rgb(134, 239, 172)']
  },
  vibrant: {
    name: 'Vibrant',
    colors: ['rgb(236, 72, 153)', 'rgb(251, 146, 60)', 'rgb(250, 204, 21)', 'rgb(34, 211, 238)']
  },
  pastel: {
    name: 'Pastel',
    colors: ['rgb(251, 207, 232)', 'rgb(191, 219, 254)', 'rgb(196, 181, 253)', 'rgb(253, 230, 138)']
  },
  monochrome: {
    name: 'Monochrome',
    colors: ['rgb(255, 255, 255)', 'rgb(209, 213, 219)', 'rgb(156, 163, 175)', 'rgb(107, 114, 128)']
  },
  warm: {
    name: 'Warm',
    colors: ['rgb(254, 215, 170)', 'rgb(254, 240, 138)', 'rgb(252, 165, 165)', 'rgb(253, 186, 116)']
  },
  cool: {
    name: 'Cool',
    colors: ['rgb(165, 243, 252)', 'rgb(147, 197, 253)', 'rgb(196, 181, 253)', 'rgb(167, 243, 208)']
  },
  neon: {
    name: 'Neon',
    colors: ['rgb(34, 211, 238)', 'rgb(168, 85, 247)', 'rgb(236, 72, 153)', 'rgb(132, 204, 22)']
  },
  earth: {
    name: 'Earth',
    colors: ['rgb(180, 83, 9)', 'rgb(217, 119, 6)', 'rgb(101, 163, 13)', 'rgb(21, 128, 61)']
  }
};

export function getPaletteKeys() {
  return Object.keys(palettes);
}

export function getPalette(key) {
  return palettes[key] || palettes.luminous;
}
