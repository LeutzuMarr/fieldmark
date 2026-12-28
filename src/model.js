// Fieldmark model v1. Keep the order of the public record schema stable.
// Every physical factor and the reference boundaries are documented in SOURCES.md.
export const regions = [
  'British Columbia',
  'Alberta',
  'Saskatchewan',
  'Manitoba',
  'Ontario',
  'Quebec',
  'New Brunswick',
  'Nova Scotia',
  'Prince Edward Island',
  'Newfoundland and Labrador',
  'Yukon',
  'Northwest Territories',
  'Nunavut',
]
const grid = [18, 438, 631, 2.5, 59, 1.9, 234, 581, 234, 17, 74, 420, 800]
const gas = [
  1966, 1962, 1920, 1915, 1921, 1926, 1919, 1919, 1919, 1919, 1966, 1966, 1966,
]
const sum = (a) => a.reduce((x, y) => x + y, 0)
const broiler =
  sum([
    760679021, 501010486, 90280, 141811350, 39735322, 3501426, 21402989,
    39061011, 17024600, 11112663, 3333799, 1322407,
  ]) /
  sum([
    1780324, 1228810, 31932, 50794, 84544, 14852, 6198, 11312, 4930, 3218, 965,
    383,
  ]) /
  1000
export const options = {
  product: ['Eggs', 'Chicken'],
  region: regions,
  method: ['Free range', 'Free run', 'Enriched housing', 'Conventional barn'],
  ration: ['Layer mix', 'Broiler mix', 'Pullet mix'],
  origin: ['Local mill', 'Other Canadian mill', 'Imported'],
  power: ['Provincial grid', 'Rooftop solar'],
  storage: ['Solid storage', 'Poultry litter', 'Aerated compost'],
  pack: ['Paperboard', 'Recycled board', 'Plastic film'],
}
export const sections = [
  'Farm & flock',
  'Feed',
  'Energy & water',
  'Manure',
  'Delivery & packaging',
]
export const fields = [
  [
    ['name', 'Public farm name'],
    ['region', 'Province or territory'],
    ['product', 'Product'],
    ['method', 'Housing'],
    ['birds', 'Birds placed', 'birds', 1, 1e7],
    ['mortality', 'Mortality', '%', 0, 99.99],
    ['output', 'Eggs sold', 'eggs', 1, 1e9],
    ['weight', 'Mean egg weight', 'g', 1, 200],
  ],
  [
    ['ration', 'Feed type'],
    ['origin', 'Feed origin'],
    ['feed', 'Feed purchased', 'kg', 0.01],
    ['haul', 'Mill to farm', 'km', 0, 40000],
  ],
  [
    ['power', 'Electricity source'],
    ['kwh', 'Electricity used', 'kWh'],
    ['gas', 'Natural gas heat', 'm³'],
    ['water', 'Water supplied', 'm³'],
  ],
  [
    ['storage', 'Management'],
    ['manure', 'Fresh manure', 'kg'],
    ['nitrogen', 'Nitrogen by mass', '%', 0, 100],
    ['volatile', 'Volatile solids', '%', 0, 100],
  ],
  [
    ['delivery', 'Average delivery', 'km', 0, 40000],
    ['pack', 'Material'],
    ['packKg', 'Packaging used', 'kg'],
    ['spread', 'Factor uncertainty', '%', 1, 90],
    ['importKm', 'US import scenario', 'km', 0, 40000],
  ],
]
export function schema(i, product) {
  return fields[i].map((row) =>
    product === 1 && row[0] === 'output'
      ? ['output', 'Meat sold', 'kg', 0.01]
      : product === 1 && row[0] === 'weight'
        ? ['weight', 'Dressing yield', '%', 1, 100]
        : row,
  )
}
const keys = fields.flat().map((x) => x[0])
const defaults = {
  name: 'Willow Creek Farm',
  region: 4,
  method: 0,
  product: 0,
  birds: 650,
  mortality: 3,
  output: 174000,
  weight: 60,
  ration: 0,
  origin: 1,
  feed: 23200,
  haul: 410,
  power: 0,
  kwh: 9200,
  gas: 440,
  water: 88,
  storage: 0,
  manure: 21200,
  nitrogen: 1.55,
  volatile: 21,
  delivery: 68,
  pack: 1,
  packKg: 670,
  spread: 20,
  importKm: 1500,
  proof: [0, 0, 0, 0, 0],
  period: '2026',
}
export const demos = [
  defaults,
  {
    ...defaults,
    name: 'Golden Acre Eggs',
    region: 1,
    method: 1,
    birds: 1200,
    mortality: 4.5,
    output: 322500,
    weight: 59.5,
    feed: 47600,
    origin: 2,
    haul: 985,
    kwh: 21000,
    gas: 1410,
    water: 164,
    storage: 1,
    manure: 42000,
    pack: 0,
    packKg: 1250,
    delivery: 160,
  },
  {
    ...defaults,
    name: 'Cedar Hill Poultry',
    product: 1,
    region: 5,
    method: 3,
    birds: 6000,
    mortality: 3.8,
    output: 9840,
    weight: 72,
    feed: 25500,
    ration: 1,
    origin: 0,
    haul: 75,
    kwh: 6200,
    gas: 2940,
    water: 71,
    storage: 1,
    manure: 9200,
    nitrogen: 2.5,
    volatile: 47,
    delivery: 125,
    pack: 2,
    packKg: 260,
  },
]
export const blank = {
  ...Object.fromEntries(keys.map((k) => [k, options[k] ? defaults[k] : ''])),
  period: '2026',
  proof: [0, 0, 0, 0, 0],
  spread: 20,
  importKm: 1500,
}
function fileChecks(d) {
  return (
    !d.hashes ||
    (Array.isArray(d.hashes) &&
      d.hashes.length === 5 &&
      d.hashes.every(
        (h, i) =>
          typeof h === 'string' &&
          (d.proof[i] ? /^[a-zA-Z0-9_-]{43}$/.test(h) : h === ''),
      ))
  )
}
export function valid(d) {
  return (
    d &&
    /^20\d\d$/.test(d.period) &&
    typeof d.period === 'string' &&
    Array.isArray(d.proof) &&
    d.proof.length === 5 &&
    d.proof.every((n) => [0, 1, 2].includes(n)) &&
    fileChecks(d) &&
    fields.every((_, i) =>
      schema(i, d.product).every(([k, , unit, min = 0, max = 1e9]) => {
        const v = d[k]
        if (k === 'name')
          return (
            typeof v === 'string' &&
            v.trim().length > 0 &&
            v.length <= 42 &&
            !/[\x00-\x1f]/.test(v)
          )
        if (!unit) return Number.isInteger(v) && !!options[k][v]
        return (
          Number.isFinite(v) &&
          v >= min &&
          v <= max &&
          ((!['birds'].includes(k) && !(k === 'output' && !d.product)) ||
            Number.isInteger(v))
        )
      }),
    )
  )
}
export function encode(d) {
  if (!valid(d)) throw Error('Check your farm inputs.')
  const data = JSON.stringify([
    d.hashes ? 2 : 1,
    ...keys.map((k) => d[k]),
    d.period,
    ...d.proof,
  ])
  const code = btoa(String.fromCharCode(...new TextEncoder().encode(data)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
  return d.hashes ? [code, ...d.hashes].join('.') : code
}
export function decode(s) {
  if (!s || s.length > 1200) throw Error()
  const [code, ...hashes] = s.split('.')
  const a = JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(
        atob(code.replaceAll('-', '+').replaceAll('_', '/')),
        (c) => c.charCodeAt(0),
      ),
    ),
  )
  if (!Array.isArray(a) || a.shift() !== (hashes.length ? 2 : 1)) throw Error()
  const d = Object.fromEntries(keys.map((k) => [k, a.shift()]))
  d.period = a.shift()
  d.proof = a
  if (hashes.length) d.hashes = hashes
  if (!valid(d)) throw Error()
  return d
}
export const mass = (d) => (d.product ? d.output : (d.output * d.weight) / 1000)
export function calculate(d, mc = true) {
  const kg = mass(d)
  const canada = d.product ? (2.4 * 100) / d.weight : 1.73 / (12 * 0.0595)
  const imported =
    (d.product ? (1.31 * 100) / d.weight : 2.08) + (0.10163 * d.importKm) / 1000
  const f = [
    [0.782, broiler, 0.584][d.ration],
    d.power ? 0.041 : grid[d.region] / 1000,
    gas[d.region] / 1000,
    0.037 / 1000,
    0.035 / 1000,
    0.1913,
    d.product ? 0.36 : 0.39,
    [0.02, 0.015, 0.005][d.storage],
    [0.005, 0.001, 0.006][d.storage],
    0.10163,
    [1.19972542, 1.09811442, 2.91650513][d.pack],
  ]
  function run(a) {
    const [feed, power, heat, ch4, n2o, water, b0, mcf, ef, lorry, pack] = a
    return [
      feed * d.feed,
      power * d.kwh,
      (heat + ch4 * 29.8 + n2o * 273) * d.gas,
      water * d.water,
      (d.manure / 100) *
        (d.volatile * b0 * 0.67 * mcf * 27 +
          ((d.nitrogen * ef * 44) / 28) * 273),
      (lorry * (d.haul * d.feed + kg * d.delivery)) / 1000,
      pack * d.packKg,
    ].map((x) => x / kg)
  }
  const parts = run(f),
    total = sum(parts),
    ratio = total / canada
  const grade = 'ABCDE'[
    [0.7, 0.9, 1.1, 1.3, Infinity].findIndex((x) => ratio <= x)
  ]
  const result = { total, kg, parts, grade, canada, imported }
  if (!mc) return result
  let seed = 341517
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const draws = new Float64Array(10000)
  for (let j = 0; j < draws.length; j++) {
    const sample = f.map((x, i) => {
      const lo =
        i === 8 ? x / 2 : i === 1 && d.power ? 0.026 : x * (1 - d.spread / 100)
      const hi =
        i === 8 ? x * 2 : i === 1 && d.power ? 0.06 : x * (1 + d.spread / 100)
      const u = rand()
      return u < (x - lo) / (hi - lo)
        ? lo + Math.sqrt(u * (hi - lo) * (x - lo))
        : hi - Math.sqrt((1 - u) * (hi - lo) * (hi - x))
    })
    draws[j] = sum(run(sample))
  }
  draws.sort()
  return { ...result, low: draws[249], high: draws[9749] }
}
