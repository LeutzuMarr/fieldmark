import React from 'react'
import { ScanLine, ArrowRight, FileText, ChevronDown } from 'lucide-react'
import {
  options,
  regions,
  demos,
  schema,
  sections,
  calculate,
  decode,
} from './model'
import { Breakdown, Disclaimer, Scale, fmt, isDemo, Grade } from './label'
import { fingerprint } from './files'
function MatchFile({ expected }) {
  const [status, show] = React.useState('')
  return (
    <div className="match">
      <label>
        Compare a private copy
        <input
          type="file"
          onChange={async (e) => {
            const file = e.target.files[0]
            if (!file) return
            if (file.size > 10485760)
              return show('File exceeds the 10 MB limit.')
            try {
              show(
                (await fingerprint(file)) === expected
                  ? 'Exact file match'
                  : 'Different file',
              )
            } catch {
              show('Comparison unavailable. Use a secure browser.')
            }
          }}
        />
      </label>
      <small>
        Checked on this device. A match confirms identical bytes only.
      </small>
      <b role="status">{status}</b>
    </div>
  )
}
export function Verification({ code, add }) {
  let d
  try {
    d = code === undefined ? demos[0] : decode(code)
  } catch {
    return (
      <section className="panel">
        <h2>We can’t read this label.</h2>
        <p>Scan the full code or ask the farm for a fresh link.</p>
        <a className="inline" href="#home">
          Return home
        </a>
      </section>
    )
  }
  const r = calculate(d)
  return (
    <>
      <div className="title">
        <span className="kicker">
          <ScanLine size={17} /> Public record · Model v1
        </span>
        <h1>{d.name}</h1>
        <p>
          {regions[d.region]}, Canada · {d.period} · {options.method[d.method]}{' '}
          · {options.product[d.product]}
        </p>
      </div>
      <div className="split">
        <section className="panel results">
          <span className="kicker">
            Class {r.grade} · Recalculated from QR data
          </span>
          <h2>
            {fmt(r.total)} <sub>kg CO₂e / kg</sub>
          </h2>
          <p>
            95% model interval · {fmt(r.low)} – {fmt(r.high)}
          </p>
          <div className="band">
            <Grade value={r.grade} />
          </div>
          <button className="pill yellow" onClick={() => add(d)}>
            View in buyer directory <ArrowRight size={17} />
          </button>
        </section>
        <section className="panel">
          <h3>Evidence & inputs</h3>
          <p className="compact">
            {isDemo(d) ? 'Illustrative demo farm. ' : ''}Open a section to check
            the figures. Attachment types are declared by the farmer. Original
            files stay private. This link is unsigned and does not verify
            identity.
          </p>
          {sections.map((s, i) => (
            <details key={s}>
              <summary>
                <span>{s}</span>
                <small>{['Manual', 'Photo', 'PDF'][d.proof[i]]}</small>
                <ChevronDown size={16} />
              </summary>
              {schema(i, d.product).map(([k, label, unit]) => (
                <div key={k} className="row datum">
                  <span>{label}</span>
                  <b>
                    {options[k]?.[d[k]] ?? d[k]} {unit}
                  </b>
                </div>
              ))}
              {d.hashes?.[i] && <MatchFile expected={d.hashes[i]} />}
            </details>
          ))}
        </section>
        <Breakdown r={r} />
        <Scale r={r} d={d} />
      </div>
      <Disclaimer d={d} />
    </>
  )
}
export function How() {
  return (
    <>
      <div className="title">
        <span className="kicker">Fieldmark · Method v1</span>
        <h1>From invoice to label.</h1>
        <p>
          One year of farm records. One kilogram of eggs or dressed chicken.
        </p>
      </div>
      <div className="split method">
        {[
          [
            '01',
            'Bring your records',
            'Choose your farm or a Canadian demo. Enter annual totals for the flock, feed, energy, water, manure, freight and packaging. Add private photos or PDFs to document your entries.',
          ],
          [
            '02',
            'Measure the footprint',
            'We multiply activity by published emissions factors and divide the sum by the mass sold. Mortality and housing inform your record. Actual output already captures losses.',
          ],
          [
            '03',
            'Read the interval',
            'The middle 95% of 10,000 seeded simulations shows how factor uncertainty affects your label. Triangular ranges use the selected spread where published bounds are missing. This is a sensitivity interval.',
          ],
          [
            '04',
            'Share with a buyer',
            'Print the label or send its link. A scan recalculates the result from public figures without exposing invoices. Buyers can add a label to their browser and download a report.',
          ],
        ].map(([n, t, p]) => (
          <article key={n} className="panel">
            <span className="marker">{n}</span>
            <h3>{t}</h3>
            <p>{p}</p>
          </article>
        ))}
      </div>
      <div className="panel saved">
        <h3>What the letters mean</h3>
        <p>
          Fieldmark’s own scale compares this estimate to historical Canadian
          production studies. A is at most 70% of the reference, B up to 90%, C
          up to 110%, D up to 130%, and E above 130%.
        </p>
        <p>
          These are screening estimates. International proxies, partial
          supply-chain coverage and differences in study years limit
          comparisons. The calculation excludes replacement birds, indirect
          manure emissions, slaughter and refrigeration unless included in
          utilities. It is not a certified life cycle assessment.
        </p>
        <a className="inline" href="/SOURCES.md" target="_blank">
          <FileText size={17} /> All factors and sources
        </a>
      </div>
      <div className="center">
        <a className="pill dark" href="#start">
          Create my label <ArrowRight size={18} />
        </a>
      </div>
    </>
  )
}
