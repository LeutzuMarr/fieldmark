import React, { useRef, useState } from 'react'
import {
  House,
  Sprout,
  ScanLine,
  SlidersHorizontal,
  ShoppingBasket,
} from 'lucide-react'
const destinations = [
  ['home', 'Home', House],
  ['start', 'Farm', Sprout],
  ['label', 'Label', ScanLine],
  ['simulator', 'Simulator', SlidersHorizontal],
  ['buyers', 'Buyers', ShoppingBasket],
]
export function Dock({ page }) {
  const [hover, show] = useState(null),
    gesture = useRef({})
  const current = destinations.findIndex(([id]) => id === page)
  function find(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    return Math.max(
      0,
      Math.min(4, Math.floor(((e.clientX - rect.x) / rect.width) * 5)),
    )
  }
  function end(e, go) {
    const g = gesture.current
    clearTimeout(g.timer)
    if (go && g.active) {
      e.preventDefault()
      location.hash = destinations[find(e)][0]
    }
    show(null)
    gesture.current = {}
  }
  return (
    <div
      className={'dock ' + (hover !== null ? 'lift' : '')}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        const root = e.currentTarget,
          i = find(e),
          id = e.pointerId
        gesture.current = {
          timer: setTimeout(() => {
            if (root.hasPointerCapture(id) || root.matches(':active'))
              root.setPointerCapture(id)
            gesture.current.active = true
            show(i)
          }, 300),
        }
      }}
      onPointerMove={(e) => {
        if (gesture.current.active) show(find(e))
      }}
      onPointerUp={(e) => end(e, true)}
      onPointerCancel={(e) => end(e, false)}
      onPointerLeave={(e) => {
        if (!gesture.current.active) end(e, false)
      }}
    >
      {destinations.map(([id, text, Icon], i) => (
        <a
          key={id}
          href={'#' + id}
          className={(hover ?? current) === i ? 'on' : ''}
          draggable="false"
        >
          <Icon size={20} />
          {text}
        </a>
      ))}
    </div>
  )
}
