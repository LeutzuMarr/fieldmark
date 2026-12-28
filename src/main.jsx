import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { del } from 'idb-keyval'
import { Home, Header } from './home'
import { Start, Form } from './farmer'
import { Buyers } from './buyers'
import { Dock } from './dock'
import { Verification, How } from './verify'
import { Simulator } from './simulator'
import { Label } from './label'
import { demos, encode, decode } from './model'
import './base.css'
import './app.css'
function read() {
  try {
    return JSON.parse(localStorage.fieldmarkV1 || '[]').map(decode)
  } catch {
    return []
  }
}
function App() {
  const [hash, setHash] = useState(location.hash),
    [farms, store] = useState(read),
    [draft, edit] = useState(null)
  const [farm, select] = useState(() =>
    location.hash === '#sample' ? demos[0] : farms[0] || demos[0],
  )
  const [page, code] = hash.slice(1).split('/')
  useEffect(() => {
    const nav = () => {
      if (location.hash === '#sample') select(demos[0])
      setHash(location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', nav)
    return () => window.removeEventListener('hashchange', nav)
  }, [])
  function begin(d) {
    edit(d)
    location.hash = 'form'
  }
  function view(d) {
    select(d)
    location.hash = 'label'
  }
  function save(ds) {
    localStorage.fieldmarkV1 = JSON.stringify(ds.map(encode))
    store(ds)
  }
  function finish(d) {
    save([d, ...farms.filter((x) => encode(x) !== encode(d))])
    view(d)
  }
  async function remove(d) {
    if (
      !confirm(
        'Remove this label and its local attachments? Shared links will still work.',
      )
    )
      return
    await del(encode(d))
    save(farms.filter((x) => encode(x) !== encode(d)))
    if (encode(farm) === encode(d)) select(demos[0])
  }
  if (!page || page === 'home') return <Home />
  const all = [
    ...new Map([...farms, ...demos, farm].map((x) => [encode(x), x])).values(),
  ]
  function add(d) {
    if (!demos.some((x) => encode(x) === encode(d)))
      save([d, ...farms.filter((x) => encode(x) !== encode(d))])
    select(d)
    location.hash = 'buyers'
  }
  let el = <Start {...{ begin, farms, remove, view }} />
  if (page === 'form' && draft) el = <Form initial={draft} finish={finish} />
  if (page === 'label' || page === 'sample')
    el = <Label d={page === 'sample' ? demos[0] : farm} begin={begin} />
  if (page === 'buyers') el = <Buyers {...{ all, add }} />
  if (page === 'verify') el = <Verification code={code} add={add} />
  if (page === 'simulator') el = <Simulator {...{ d: farm, all, select }} />
  if (page === 'how') el = <How />
  return (
    <>
      <Header key={'header' + hash} />
      <main className="appear" key={hash}>
        {el}
      </main>
      {page !== 'form' && <Dock page={page} />}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
