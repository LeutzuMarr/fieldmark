import React, { useState } from 'react'
import { ArrowUpRight, Download, Search, Check, X, Tag } from 'lucide-react'
import { calculate, regions, options, encode, decode, demos } from './model'
import { publicLink, Grade, fmt, isDemo, stages } from './label'
function csvRow(row) {
  return row
    .map(
      (x) =>
        '"' +
        String(x)
          .replace(/^([\s]*[=+@-])/, "'$1")
          .replaceAll('"', '""') +
        '"',
    )
    .join(',')
}
function download(list) {
  const header = [
    'Farm',
    'Province or territory',
    'Product',
    'Year',
    'Record type',
    'Class',
    'kg CO2e/kg',
    'P2.5',
    'P97.5',
    'Output (kg)',
    'Total kg CO2e',
    ...stages.map((x) => x + ' (kg CO2e/kg)'),
    'Evidence sections',
    'Public record',
    'Method',
  ]
  const records = list.map((d) => {
    const r = calculate(d)
    return [
      d.name,
      regions[d.region],
      options.product[d.product],
      d.period,
      isDemo(d) ? 'Demo' : 'Self-reported estimate',
      r.grade,
      r.total,
      r.low,
      r.high,
      r.kg,
      r.total * r.kg,
      ...r.parts,
      d.proof.filter(Boolean).length,
      publicLink(d),
      'Fieldmark v1 - partial inventory',
    ]
  })
  const blob = new Blob(
    ['\uFEFF' + [header, ...records].map(csvRow).join('\r\n')],
    { type: 'text/csv;charset=utf-8' },
  )
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'fieldmark-report.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 3000)
}
export function Buyers({ all, add }) {
  const [q, search] = useState(''),
    [region, place] = useState(''),
    [kind, category] = useState(''),
    [code, change] = useState(''),
    [msg, say] = useState('')
  const [sponsor, pay] = useState(null),
    [paid, mark] = useState(() =>
      JSON.parse(localStorage.fieldmarkSponsored || '[]'),
    )
  const list = all.filter(
    (d) =>
      (region === '' || d.region === +region) &&
      (kind === '' || d.product === +kind) &&
      d.name.toLowerCase().includes(q.trim().toLowerCase()),
  )
  function importLabel(e) {
    e.preventDefault()
    try {
      const d = decode(code.trim().split('#verify/')[1])
      add(d)
      change('')
      say('Added ' + d.name + ' to this browser.')
      place('')
      category('')
      search('')
    } catch {
      say('Paste a full Fieldmark public record link.')
    }
  }
  return (
    <>
      <div className="row heading">
        <div>
          <span className="kicker">Buyer directory · Canada</span>
          <h1>Shop local farms.</h1>
        </div>
        <button
          className="pill dark"
          disabled={!list.length}
          onClick={() => download(list)}
        >
          <Download size={18} /> Export CSV ({list.length})
        </button>
      </div>
      <p className="intro">
        Compare labels from demo farms and records shared with this browser.
        Farmers use Fieldmark for free. Buyers can sponsor a label.
      </p>
      <div className="filters">
        <label>
          <Search size={18} />
          <input
            aria-label="Search farms"
            placeholder="Find a farm"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <select
          aria-label="Filter by region"
          value={region}
          onChange={(e) => place(e.target.value)}
        >
          <option value="">All regions</option>
          {regions.map((x, i) => (
            <option value={i} key={x}>
              {x}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by product"
          value={kind}
          onChange={(e) => category(e.target.value)}
        >
          <option value="">All products</option>
          <option value="0">Eggs</option>
          <option value="1">Chicken</option>
        </select>
      </div>
      <div className="directory">
        {list.map((d) => {
          const r = calculate(d),
            id = encode(d),
            i = demos.findIndex((x) => encode(x) === id)
          return (
            <article className="panel farmcard" key={id}>
              <div
                className={
                  'cover p' + (i < 0 ? (d.product ? 1 : 2) : [2, 0, 1][i])
                }
              >
                <div className="photo" />
                <span className="tag">
                  {isDemo(d) ? 'Demo · ' : ''}
                  {options.product[d.product]}
                </span>
              </div>
              <h3>{d.name}</h3>
              <small>
                {regions[d.region]} · {d.period} · {options.method[d.method]}
              </small>
              <div className="score">
                {fmt(r.total)} <small>kg CO₂e/kg</small>
              </div>
              <Grade value={r.grade} />
              <div className="row">
                <a className="inline" href={'#verify/' + id}>
                  View label <ArrowUpRight size={16} />
                </a>
                {paid.includes(id) ? (
                  <small>
                    <Check size={14} /> Demo sponsored
                  </small>
                ) : (
                  <button className="inline" onClick={() => pay(d)}>
                    <Tag size={15} /> Sponsor
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>
      {!list.length && (
        <p>No farms match these filters. Try another product or region.</p>
      )}
      <form className="panel saved" onSubmit={importLabel}>
        <h3>Add a shared label</h3>
        <div className="row">
          <input
            type="text"
            aria-label="Shared label link"
            placeholder="Paste a Fieldmark verification link"
            required
            value={code}
            onChange={(e) => change(e.target.value)}
          />
          <button className="pill dark">Add farm</button>
        </div>
        <p role="status">{msg}</p>
      </form>
      {sponsor && (
        <div className="backdrop" onClick={() => pay(null)}>
          <div
            className="panel appear"
            role="dialog"
            aria-modal="true"
            aria-label="Demo sponsorship"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Escape') pay(null)
            }}
          >
            <div className="row">
              <span className="marker">Demo checkout</span>
              <button aria-label="Close" autoFocus onClick={() => pay(null)}>
                <X />
              </button>
            </div>
            <h2>Sponsor a label</h2>
            <p>
              {sponsor.name} · {sponsor.period} ·{' '}
              {options.product[sponsor.product]}
            </p>
            <h3>CA$5.00</h3>
            <p className="compact">
              Illustrative price for one annual label. No money changes hands.
              The sponsorship is saved in this browser.
            </p>
            <button
              className="pill dark"
              onClick={() => {
                const next = [...paid, encode(sponsor)]
                localStorage.fieldmarkSponsored = JSON.stringify(next)
                mark(next)
                pay(null)
              }}
            >
              Confirm demo sponsorship
            </button>
          </div>
        </div>
      )}
    </>
  )
}
