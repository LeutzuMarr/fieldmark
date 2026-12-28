import React, { useState } from 'react'
import { Check, RotateCcw } from 'lucide-react'
import { calculate, encode, options } from './model'
import { simulate } from './scenarios'
import { fmt } from './label'
function Dial({ value, set }) {
  function drag(e) {
    const r = e.currentTarget.getBoundingClientRect()
    const deg =
      (Math.atan2(
        e.clientX - r.left - r.width / 2,
        r.top + r.height / 2 - e.clientY,
      ) *
        180) /
      Math.PI
    set(Math.min(15, Math.max(0, Math.round((deg + 135) / 18))))
  }
  return (
    <div
      className="dial"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        drag(e)
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e)
      }}
    >
      <div className="ticks" />
      <div className="knob" style={{ rotate: value * 18 - 135 + 'deg' }} />
      <span>{value}%</span>
      <small>Less feed waste</small>
      <input
        aria-label="Feed waste reduction percentage"
        type="range"
        min="0"
        max="15"
        value={value}
        onChange={(e) => set(+e.target.value)}
      />
    </div>
  )
}
export function Simulator({ d, all, select }) {
  const [chosen, pick] = useState([0]),
    [percent, turn] = useState(5),
    [costs, prices] = useState([-240, 180, 850, 300, -40])
  const r = calculate(d, false),
    v = simulate(d, chosen, percent),
    diff = (r.total - v) * r.kg
  const items = [
    [
      'Reduce wasted feed',
      'Keep output fixed with ' + percent + '% less feed.',
    ],
    ['Source feed locally', 'Shorten the mill trip to 50 km or less.'],
    ['Switch to rooftop solar', 'Replace grid electricity with solar.'],
    ['Compost manure', 'Use a static pile with forced air.'],
    ['Combine deliveries', 'Reduce delivery tonne-km by 30%.'],
  ]
  const changes = items.map(
    (_, i) => (r.total - simulate(d, [i], percent)) * r.kg,
  )
  const best = changes.indexOf(Math.max(...changes))
  const cost = chosen.reduce((a, i) => a + (Number(costs[i]) || 0), 0)
  function toggle(i) {
    pick(chosen.includes(i) ? chosen.filter((x) => x !== i) : [...chosen, i])
  }
  return (
    <>
      <div className="row heading">
        <div>
          <span className="kicker">Simulator</span>
          <h1>What cuts the most?</h1>
        </div>
        <select
          className="farmSelect"
          aria-label="Farm"
          value={encode(d)}
          onChange={(e) =>
            select(all.find((x) => encode(x) === e.target.value))
          }
        >
          {all.map((x) => (
            <option key={encode(x)} value={encode(x)}>
              {x.name} · {options.product[x.product]}
            </option>
          ))}
        </select>
      </div>
      <div className="split simulator">
        <section className="panel darksim">
          <span className="kicker">Drag to adjust feed savings</span>
          <Dial
            value={percent}
            set={(n) => {
              turn(n)
              if (!chosen.includes(0)) toggle(0)
            }}
          />
          <div className="simNum" key={v}>
            {fmt(v, 3)} <small>kg CO₂e / kg</small>
          </div>
          <p>
            From {fmt(r.total, 3)} ·{' '}
            {fmt((Math.abs(diff) / (r.total * r.kg)) * 100, 1)}%{' '}
            {diff >= 0 ? 'lower' : 'higher'}
          </p>
          <hr />
          <div className="row">
            <span>Annual CO₂e {diff >= 0 ? 'avoided' : 'increase'}</span>
            <b>{fmt(Math.abs(diff), 1)} kg</b>
          </div>
          <div className="row">
            <span>Annual {cost < 0 ? 'savings' : 'cost'}</span>
            <b>CA${fmtMoney(Math.abs(cost))}</b>
          </div>
          <button
            className="inline"
            onClick={() => {
              pick([])
              turn(5)
            }}
          >
            <RotateCcw size={15} /> Clear measures
          </button>
        </section>
        <section className="panel">
          <h3>Choose your changes</h3>
          <p className="compact">
            Compare annual CO₂e savings. Edit example net costs in CAD. Enter a
            negative cost for savings.
          </p>
          {items.map(([t, h], i) => (
            <div className="measure" key={i}>
              <button
                aria-pressed={chosen.includes(i)}
                onClick={() => toggle(i)}
              >
                <span className="box">
                  {chosen.includes(i) && <Check size={16} />}
                </span>
                <span>
                  <b>{t}</b>
                  <small>{h}</small>
                  <strong>
                    {changes[i] >= 0 ? '−' : '+'}
                    {fmt(Math.abs(changes[i]), 1)} kg{' '}
                    {best === i && changes[i] > 0 ? '· Biggest cut' : ''}
                  </strong>
                </span>
              </button>
              <label>
                CA$ / yr
                <input
                  type="number"
                  aria-label={t + ' cost'}
                  value={costs[i]}
                  onChange={(e) =>
                    prices(costs.map((v, j) => (j === i ? e.target.value : v)))
                  }
                />
              </label>
            </div>
          ))}
        </section>
      </div>
      <p className="note">
        These are what-if scenarios. Combined changes are recalculated together.
        Composting or switching power sources can increase emissions. Your saved
        label stays unchanged.
      </p>
    </>
  )
}
function fmtMoney(v) {
  return v.toLocaleString('en-CA', { maximumFractionDigits: 2 })
}
