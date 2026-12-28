import { calculate } from './model.js'
export function simulate(d, selected, percent) {
  const after = { ...d }
  if (selected.includes(0)) after.feed *= 1 - percent / 100
  if (selected.includes(1)) after.haul = Math.min(50, d.haul)
  if (selected.includes(2)) after.power = 1
  if (selected.includes(3)) after.storage = 2
  if (selected.includes(4)) after.delivery *= 0.7
  return calculate(after, false).total
}
