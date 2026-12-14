import { useEffect, useState } from 'react'
import { PATTERNS, tilt, useTheme } from '@/lib/theme'

const CELL = 68

function useViewport() {
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  useEffect(() => {
    let timer: number | undefined
    const onResize = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setSize({ w: window.innerWidth, h: window.innerHeight }), 150)
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('resize', onResize)
    }
  }, [])
  return size
}

/** Ekranın arkasında soluk emoji deseni; içerik kartlarının arasında görünür. */
export function PatternBackground() {
  const { pattern } = useTheme()
  const { w, h } = useViewport()
  const emojis = PATTERNS.find((p) => p.id === pattern)?.emojis ?? []
  if (!emojis.length) return null

  const cols = Math.ceil(w / CELL) + 1
  const rows = Math.ceil(h / CELL) + 1
  const cells = Array.from({ length: cols * rows }, (_, i) => i)

  return (
    <div className="pattern-bg" aria-hidden>
      {cells.map((i) => {
        const row = Math.floor(i / cols)
        const col = i % cols
        return (
          <span
            key={i}
            style={{
              left: col * CELL + (row % 2 ? CELL / 2 : 0) - CELL / 2,
              top: row * CELL - CELL / 3,
              transform: `rotate(${tilt(i)}deg)`,
            }}
          >
            {emojis[(i * 5 + row * 3) % emojis.length]}
          </span>
        )
      })}
    </div>
  )
}
