import React, { useState, useEffect } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  Check,
  FileText,
  LockKeyhole,
  Upload,
  Trash2,
  Sprout,
  ChevronRight,
  Wheat,
  Zap,
  Truck,
  Recycle,
  Plus,
} from 'lucide-react'
import { fingerprint } from './files'
import { get, set, del } from 'idb-keyval'
import {
  blank,
  demos,
  encode,
  options,
  regions,
  schema,
  sections,
} from './model'
export const steps = [Sprout, Wheat, Zap, Recycle, Truck]
export function FarmPhoto({ index = 0 }) {
  return (
    <div className={'thumb p' + [2, 0, 1, 3][index % 4]}>
      <div className="photo" />
    </div>
  )
}
export function Start({ begin, farms, remove, view }) {
  return (
    <>
      <div className="title">
        <span className="kicker">Farmer workspace</span>
        <h1>Let’s meet your farm.</h1>
        <p>
          Use your records for one production year, or try a farm with the
          numbers filled in.
        </p>
      </div>
      <div className="split">
        <div className="newfarm panel">
          <Sprout size={38} />
          <div>
            <h2>Start fresh</h2>
            <p>
              Enter your own figures and attach a photo or PDF at each step.
            </p>
            <button className="pill" onClick={() => begin(blank)}>
              <Plus size={18} /> Add my farm
            </button>
          </div>
        </div>
        <section className="panel">
          <h3>Try a demo farm</h3>
          {demos.map((d, i) => (
            <button className="farmline" key={i} onClick={() => begin(d)}>
              <FarmPhoto index={i} />
              <div>
                <b>{d.name}</b>
                <small>
                  {regions[d.region]} · {options.product[d.product]} ·{' '}
                  {d.birds.toLocaleString('en-CA')} birds
                </small>
              </div>
              <ChevronRight />
            </button>
          ))}
        </section>
      </div>
      {farms.length > 0 && (
        <section className="panel saved">
          <h3>Saved on this device</h3>
          {farms.map((d) => (
            <div className="farmline" key={encode(d)}>
              <button className="left" onClick={() => view(d)}>
                <b>{d.name}</b>
                <small>
                  {d.period} · {options.product[d.product]}
                </small>
              </button>
              <button
                className="iconbtn"
                aria-label="Remove saved label"
                onClick={() => remove(d)}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </section>
      )}
      <p className="note">
        <LockKeyhole size={15} /> Records stay in this browser. You choose who
        gets the public link.
      </p>
    </>
  )
}
export function FileLink({ file }) {
  const [url, setUrl] = useState()
  useEffect(() => {
    const u = URL.createObjectURL(file)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [file])
  return (
    <a download={file.name} href={url} className="file">
      <FileText size={18} /> {file.name}
    </a>
  )
}
const hints = [
  'Use a public business alias only. Egg mass or meat sold sets the denominator. Mortality and housing describe the flock and are already reflected in output.',
  'Enter the main ration and its actual one-way road distance. Origin describes the trip. Only kilometres affect freight.',
  'Use billed totals. Include electric heating in electricity. Enter zero for any unused service.',
  'Use wet weight and lab percentages on a fresh weight basis. The management system affects both methane and nitrous oxide.',
  'Use distance weighted by shipments and the mass of packaging. The last two fields set modelling assumptions.',
]
export function Form({ initial, finish }) {
  const [step, go] = useState(0),
    [d, update] = useState(initial),
    [files, save] = useState([]),
    [error, warn] = useState(''),
    [loading, busy] = useState(false)
  const attachment = files[step]
  useEffect(() => {
    let active = true
    if (initial.name)
      get(encode(initial))
        .then((a) => {
          if (active && a) save(a)
        })
        .catch(() => warn('Local evidence storage is unavailable.'))
    return () => {
      active = false
    }
  }, [initial])
  function change(k, v) {
    const extra = k === 'product' ? { output: '', weight: '', ration: v } : {}
    update({ ...d, [k]: v, ...extra })
  }
  function jump(i) {
    go(i)
    warn('')
    window.scrollTo(0, 0)
  }
  function attach(file) {
    warn('')
    if (
      file &&
      (!/^(image\/(png|jpeg|webp|heic|heif)|application\/pdf)$/.test(
        file.type,
      ) ||
        file.size > 10 * 1024 * 1024 ||
        !file.size)
    )
      return warn('Choose a valid photo or PDF up to 10 MB.')
    const a = files.slice()
    a[step] = file
    save(a)
  }
  async function submit(e) {
    e.preventDefault()
    if (!d.name.trim()) return warn('Enter a public farm name.')
    if (step === 3 && d.manure > 0 && (!d.nitrogen || !d.volatile))
      return warn('Enter nitrogen and volatile solids for the recorded manure.')
    if (step < 4) return jump(step + 1)
    const record = {
      ...d,
      name: d.name.trim(),
      proof: sections.map((_, i) =>
        files[i]?.type === 'application/pdf' ? 2 : files[i] ? 1 : 0,
      ),
    }
    busy(true)
    try {
      if (files.some(Boolean))
        record.hashes = await Promise.all(
          sections.map((_, i) => (files[i] ? fingerprint(files[i]) : '')),
        )
      else delete record.hashes
      const key = encode(record)
      await Promise.all([
        files.some(Boolean) ? set(key, files) : del(key),
        new Promise((r) => setTimeout(r, 1050)),
      ])
      finish(record)
    } catch {
      busy(false)
      warn('Could not save your record. Check browser storage and try again.')
    }
  }
  if (loading)
    return (
      <div className="loading">
        <div className="orb">
          {Array.from({ length: 64 }, (_, i) => (
            <i key={i} style={{ '--i': i }} />
          ))}
        </div>
        <h2>Growing your label…</h2>
        <p>Running 10,000 footprint simulations</p>
      </div>
    )
  return (
    <div className="wizard">
      <aside>
        <div className="kicker">Your carbon label</div>
        <h1>{d.name || 'New farm'}</h1>
        <div className="steps">
          {sections.map((name, i) => {
            const Icon = steps[i]
            return (
              <button
                key={i}
                type="button"
                disabled={i >= step}
                className={i === step ? 'current' : i < step ? 'done' : ''}
                onClick={() => jump(i)}
              >
                <span>
                  {i < step ? <Check size={17} /> : <Icon size={18} />}
                </span>
                {name}
              </button>
            )
          })}
        </div>
      </aside>
      <form onSubmit={submit} className="panel form">
        <div key={step} className="appear">
          <span className="kicker">Step {step + 1} of 5</span>
          <h2>{sections[step]}</h2>
          <p>{hints[step]}</p>
          <div className="inputs">
            {schema(step, d.product).map(
              ([k, label, unit, min = 0, max = 1e9]) => (
                <label key={k}>
                  {label}
                  {options[k] ? (
                    <select
                      value={d[k]}
                      onChange={(e) => change(k, +e.target.value)}
                    >
                      {options[k].map((x, i) => (
                        <option value={i} key={x}>
                          {x}
                        </option>
                      ))}
                    </select>
                  ) : k === 'name' ? (
                    <input
                      required
                      maxLength={42}
                      placeholder="Farm alias"
                      value={d.name}
                      onChange={(e) => change(k, e.target.value)}
                    />
                  ) : (
                    <div className="number">
                      <input
                        required
                        type="number"
                        step={unit === 'birds' || unit === 'eggs' ? 1 : 'any'}
                        min={min}
                        max={max}
                        placeholder="0"
                        value={d[k]}
                        onChange={(e) =>
                          change(
                            k,
                            e.target.value === '' ? '' : +e.target.value,
                          )
                        }
                      />
                      <span>{unit}</span>
                    </div>
                  )}
                </label>
              ),
            )}
            {step === 0 && (
              <label>
                Reporting year
                <input
                  required
                  pattern="20[0-9]{2}"
                  title="Enter a year from 2000 to 2099"
                  inputMode="numeric"
                  value={d.period}
                  onChange={(e) => change('period', e.target.value)}
                />
              </label>
            )}
          </div>
          {attachment ? (
            <div className="upload">
              <FileLink file={attachment} />
              <button
                type="button"
                aria-label="Remove proof"
                onClick={() => attach(null)}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ) : (
            <label className="upload">
              <Upload size={20} />
              <span>
                Attach{' '}
                {
                  [
                    'flock record',
                    'feed invoice',
                    'utility bill',
                    'manure record',
                    'delivery invoice',
                  ][step]
                }
                <small>Photo or PDF · Up to 10 MB · Optional for demo</small>
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/heic,image/heif,application/pdf"
                onChange={(e) => attach(e.target.files[0])}
              />
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          <small className="privacy">
            <LockKeyhole size={14} /> Files stay on this device. The QR shares
            all entered values, evidence types and file fingerprints. Use no
            personal details.
          </small>
          <div className="row">
            <button
              type="button"
              className="inline"
              onClick={() =>
                step ? jump(step - 1) : (location.hash = 'start')
              }
            >
              <ArrowLeft size={17} /> Back
            </button>
            <button className="pill dark" type="submit">
              {step === 4 ? 'Calculate label' : 'Continue'}{' '}
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
