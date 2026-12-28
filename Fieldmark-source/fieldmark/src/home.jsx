import React from 'react'
import { ArrowUpRight, ArrowRight, Menu, X } from 'lucide-react'
export function Logo() {
  return (
    <a className="logo" href="#home" aria-label="Fieldmark home">
      <svg width="37" height="37" viewBox="0 0 42 42" fill="currentColor">
        {Array.from({ length: 10 }, (_, i) => (
          <ellipse
            key={i}
            cx="21"
            cy="8"
            rx="4"
            ry="7.6"
            transform={'rotate(' + i * 36 + ' 21 21)'}
          />
        ))}
      </svg>
      Fieldmark
    </a>
  )
}
function Butterfly({ n }) {
  return (
    <div aria-hidden className={'butter b' + n}>
      <svg viewBox="0 0 100 80" fill="none">
        <path
          stroke="#302221"
          strokeWidth="1.5"
          d="M50 46Q49 15 37 8M50 46Q51 15 63 8"
        />
        {[0, 1].map((i) => (
          <g key={i} transform={i ? 'translate(100 0) scale(-1 1)' : ''}>
            <g className="wing">
              <path
                fill="#221f1a"
                d="M50 45Q8 -14 2 7Q-5 36 23 43Q9 64 28 71Q43 78 50 51"
              />
              <path
                fill="#ffb512"
                d="M47 43L19 15Q16 32 26 38L46 46L24 42Q16 56 33 65Q43 65 47 49"
              />
              <path
                d="M48 46L16 25M50 47L22 51M47 47L29 62M48 47L38 64M46 42L24 30"
                strokeWidth="1.6"
                stroke="#382616"
              />
              {[
                [6, 12],
                [7, 19],
                [9, 25],
                [14, 31],
                [12, 11],
                [24, 57],
                [29, 66],
                [36, 68],
              ].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="1.8" fill="#fff3cf" />
              ))}
            </g>
          </g>
        ))}
        <ellipse fill="#271c15" cx="50" cy="46" rx="2.8" ry="14" />
      </svg>
    </div>
  )
}
export function Header({ home = false }) {
  const [open, set] = React.useState(false)
  return (
    <header className={home ? 'sky' : ''}>
      <Logo />
      <nav className={open ? 'open' : ''} onClick={() => set(false)}>
        <a href="#how">How it works</a>
        <a href="#sample">Sample label</a>
        <a href="#simulator">Simulator</a>
        <a href="#buyers">For buyers</a>
      </nav>
      <a className="pill topcta" href="#start">
        Get started <ArrowUpRight size={17} />
      </a>
      <button
        className="mobileMenu"
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  )
}
export function Home() {
  const photos = [
    ['Your farm', 'start', 'Farm setup'],
    ['Your flock', 'sample', 'Egg label'],
    ['Your eggs', 'verify', 'Public record'],
    ['Your buyers', 'buyers', 'Buyers'],
  ]
  return (
    <div className="scene">
      <Header home />
      <div className="hero">
        <span className="marker">Meet Fieldmark</span>
        <h1>
          Carbon labels<span className="desktopSpace"> </span>
          <br className="phoneBreak" />
          for local farms
        </h1>
        <p>Turn farm invoices into a carbon label your buyers can scan.</p>
      </div>
      <div className="fan">
        {photos.map(([text, target, hint], i) => (
          <a
            key={text}
            href={'#' + target}
            className={'snap p' + i}
            aria-label={hint}
          >
            <div className="photo" />
            {(i === 0 || i === 3) && (
              <span>{i === 0 ? 'Farm raised' : 'Locally grown'}</span>
            )}
          </a>
        ))}
      </div>
      <div className="action">
        <a href="#start" className="pill primary">
          Create my label <ArrowRight size={20} />
        </a>
        <small>Free for farmers</small>
      </div>
      {[1, 2, 3, 4].map((n) => (
        <Butterfly key={n} n={n} />
      ))}
    </div>
  )
}
