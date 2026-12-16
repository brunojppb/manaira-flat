// Local metres, aligned with the survey. The edited flat always stays at Y = 0.
// +X faces the avenue, +Z faces the balcony side. Exterior dimensions are estimates.
export const home = 4
export const storeys = 9
export const rise = 2.82
export const coreX = -7.85
export const midZ = 0.9
export const ground = (1 - home) * rise - 3.15
export const elevation = (level) => (level === 0 ? ground : (level - home) * rise)
export const levels = Array.from({ length: storeys }, (_, i) => i + 1)
export const lot = { rear: -27, front: 7, left: -11.7, right: 13.5 }

// Six stalls on either side of the lobby plus six against the back wall.
// Highlight an illustrative bay without assigning a real parking number.
export const bays = []
for (const side of [-1, 1]) {
  for (const offset of [-8.25, -5.75, -3.25, 3.25, 5.75, 8.25]) {
    bays.push({
      x: coreX + offset,
      z: midZ + side * 3.15,
      angle: side === 1 ? 0 : Math.PI,
      featured: side === 1 && offset === 3.25,
    })
  }
}
for (let i = 0; i < 6; i++) bays.push({ x: -24.3, z: midZ + (i - 2.5) * 2.5, angle: Math.PI / 2 })

export function layers(level) {
  return {
    roof: level === null,
    closed: levels.filter((n) => level === null || n < level),
    cut: level > 0,
    flat: level === home,
    garage: level === 0,
  }
}
