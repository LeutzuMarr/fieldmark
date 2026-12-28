import React, { useState, useMemo } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import {
  Link2,
  Printer,
  ArrowUpRight,
  ScanLine,
  ArrowRight,
  Pencil,
  Info,
  Check,
} from 'lucide-react'
import { calculate, options, regions, encode, demos } from './model'
import { Logo } from './home'
export const stages = [
  'Feed',
  'Electricity',
  'Heating',
  'Water',
  'Manure',
  'Transport',
  'Packaging',
]
export const colors = [
  '#267453',
  '#8cc572',
  '#ffc453',
  '#66bade',
  '#bc9aee',
  '#f28559',
  '#c4cf5a',
]
export const fmt = (n, d = 2) =>
  n.toLocaleString('en-CA', {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  })
export const publicLink = (d) =>
  location.origin + location.pathname + '#verify/' + encode(d)
export const isDemo = (d) => demos.some((x) => encode(d) === encode(x))
export function Grade({ value }) {
  return (
    <div className="grade" aria-label={'Carbon class ' + value}>
      {Array.from('ABCDE', (g) => (
        <span key={g} className={value === g ? 'chosen' : ''}>
          {g}
        </span>
      ))}
    </div>
  )
}
export function Sticker({ d, r }) {
  return (
    <article className="sticker">
      <div className="row">
        <Logo />
        <b className="kicker">{d.period} · CA</b>
      </div>
      <div className="stickerBody">
        <div>
          <b>{d.name}</b>
          <small>
            {regions[d.region]} · {options.product[d.product]}
          </small>
          <strong>{fmt(r.total)}</strong>
          <small>kg CO₂e / kg of {d.product ? 'chicken' : 'eggs'}</small>
        </div>
        <a
          target="_blank"
          rel="noopener"
          href={publicLink(d)}
          aria-label="Scan or open public record"
        >
          <QRCodeSVG
            value={publicLink(d)}
            size={138}
            level="M"
            marginSize={4}
          />
        </a>
      </div>
      <Grade value={r.grade} />
      <div className="row fine">
        <span>
          95% range {fmt(r.low)}–{fmt(r.high)}
        </span>
        <span>{isDemo(d) ? 'Demo · ' : ''}Estimate · Scan for inputs</span>
      </div>
    </article>
  )
}
export function Breakdown({ r }) {
  return (
    <section className="panel">
      <div className="row">
        <h3>Emissions by stage</h3>
        <small>kg CO₂e/kg</small>
      </div>
      <div className="stack">
        {r.parts.map((v, i) => (
          <div
            key={i}
            style={{ width: (100 * v) / r.total + '%', background: colors[i] }}
          />
        ))}
      </div>
      {stages.map((s, i) => (
        <div className="stat" key={s}>
          <i style={{ background: colors[i] }} />
          {s}
          <small>{fmt((r.parts[i] / r.total) * 100, 1)}%</small>
          <b>{fmt(r.parts[i], 3)}</b>
        </div>
      ))}
    </section>
  )
}
export function Scale({ r, d }) {
  const max = Math.max(r.canada, r.imported, r.total)
  return (
    <section className="panel">
      <h3>How you compare</h3>
      <p className="compact">
        kg CO₂e per kg of {d.product ? 'chicken' : 'eggs'} · Lower is better
      </p>
      {['Your farm', 'Canadian average', 'US import scenario'].map(
        (name, i) => {
          const v = [r.total, r.canada, r.imported][i]
          return (
            <div key={name} className="bar">
              <div className="row">
                {name}
                <b>{fmt(v)}</b>
              </div>
              <div>
                <div
                  style={{
                    width: (100 * v) / max + '%',
                    background: ['#368557', '#f5be42', '#94bcde'][i],
                  }}
                />
              </div>
            </div>
          )
        },
      )}
      <p className="compact">
        Historical production studies have different boundaries.{' '}
        {d.product ? 'Live weights converted at ' + d.weight + '% yield. ' : ''}
        US scenario adds {fmt(d.importKm, 0)} km of trucking. Use as context
        only.
      </p>
      <a className="inline" href="#how">
        See assumptions <ArrowUpRight size={16} />
      </a>
    </section>
  )
}
export function Disclaimer({ d }) {
  return (
    <div className="disclaimer">
      <Info size={18} />
      <span>
        Estimated from{' '}
        {isDemo(d) ? 'illustrative farm data' : 'self-reported records'}. No
        third-party audit. The 95% model interval uses 10,000 draws and ±
        {d.spread}% default factor uncertainty where ranges are unavailable.{' '}
        <a href="#how">View method</a>
      </span>
    </div>
  )
}
export function Print({ d, r }) {
  const [count, num] = useState(1),
    [copy, msg] = useState('Copy link')
  async function share() {
    try {
      await navigator.clipboard.writeText(publicLink(d))
      msg('Copied')
      setTimeout(() => msg('Copy link'), 2200)
    } catch {
      window.prompt('Copy public label URL', publicLink(d))
    }
  }
  return (
    <>
      <div className="row actions">
        <button className="pill" onClick={share}>
          {copy === 'Copied' ? <Check size={18} /> : <Link2 size={18} />} {copy}
        </button>
        <a className="pill" href={'#verify/' + encode(d)}>
          <ScanLine size={18} /> Verify
        </a>
      </div>
      <form
        className="printform"
        onSubmit={(e) => {
          e.preventDefault()
          window.print()
        }}
      >
        <label>
          Copies
          <input
            aria-label="Label copies"
            type="number"
            min="1"
            max="60"
            required
            value={count}
            onChange={(e) => num(e.target.value)}
          />
        </label>
        <button className="pill dark">
          <Printer size={18} /> Print labels
        </button>
      </form>
      <small>
        Choose a connected printer or Save as PDF. Print at actual size.
      </small>
      <div className="paper">
        {Array.from({ length: Math.min(60, Math.max(1, +count)) }, (_, i) => (
          <Sticker d={d} r={r} key={i} />
        ))}
      </div>
    </>
  )
}
export function Label({ d, begin }) {
  const r = useMemo(() => calculate(d), [d])
  return (
    <>
      <div className="row heading">
        <div>
          <span className="kicker">
            {isDemo(d) ? 'Demo farm' : 'Farm report'} · {d.period}
          </span>
          <h1>Your carbon label</h1>
        </div>
        <button className="pill" onClick={() => begin(d)}>
          <Pencil size={16} /> Edit inputs
        </button>
      </div>
      <div className="split labelgrid">
        <div className="preview">
          <Sticker d={d} r={r} />
          <Print d={d} r={r} />
        </div>
        <div className="panel results">
          <span className="kicker">Estimated footprint</span>
          <h2>
            {fmt(r.total)} <sub>kg CO₂e / kg</sub>
          </h2>
          <p>
            95% model interval · {fmt(r.low)} – {fmt(r.high)}
          </p>
          <hr />
          <h3>
            {fmt(r.kg, 0)} kg of {d.product ? 'chicken' : 'eggs'}
          </h3>
          <p>
            {fmt((r.kg * r.total) / 1000, 2)} tonnes CO₂e this year across seven
            stages.
          </p>
          <a className="pill yellow" href="#simulator">
            Find the biggest reduction <ArrowRight size={18} />
          </a>
        </div>
        <Breakdown r={r} />
        <Scale r={r} d={d} />
      </div>
      <Disclaimer d={d} />
    </>
  )
}
