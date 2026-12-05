import { useState, useEffect, useMemo } from 'react'
import './index.scss'

// ── Seeded RNG for consistent layout across renders ─────────────────
function seededRng(seed) {
  let s = seed >>> 0
  return () => {
    s = Math.imul(s ^ (s >>> 15), s | 1)
    s ^= s + Math.imul(s ^ (s >>> 7), s | 61)
    return ((s ^ (s >>> 14)) >>> 0) / 4294967296
  }
}

// ── Doodle symbols — Y2K tech + girly sparkles ──────────────────────
const SYMBOLS = [
  // Tech
  { sym: '</>', family: 'mono' },
  { sym: '{ }', family: 'mono' },
  { sym: '>>>', family: 'mono' },
  { sym: '[ ]', family: 'mono' },
  { sym: '##',  family: 'mono' },
  { sym: '$',   family: 'mono' },
  { sym: '~',   family: 'mono' },
  // Sparkles / stars (girly Y2K)
  { sym: '✦',   family: 'text' },
  { sym: '✧',   family: 'text' },
  { sym: '★',   family: 'text' },
  { sym: '⋆',   family: 'text' },
  { sym: '✶',   family: 'text' },
  { sym: '✴',   family: 'text' },
  { sym: '✸',   family: 'text' },
  // Math/logic (tech-girly mix)
  { sym: '∞',   family: 'text' },
  { sym: '◈',   family: 'text' },
  { sym: '⟨⟩',  family: 'text' },
  { sym: '⌀',   family: 'text' },
]

// Y2K color palette: pinks, purples, teals, gold
const COLORS = [
  '#f9a8d4', // soft pink
  '#e879f9', // fuchsia
  '#c084fc', // purple
  '#7dd3fc', // sky blue
  '#86efac', // mint green
  '#fde68a', // warm yellow
  '#c8a96e', // gold
  '#a5f3fc', // cyan
  '#f0abfc', // light purple
  '#fb923c', // orange (rare)
]

const UNLOCK = 0.80

export default function FloatingDoodles() {
  const [scrollPct, setScrollPct] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const max = document.body.scrollHeight - window.innerHeight
      setScrollPct(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isUnlocked = scrollPct >= UNLOCK

  // Generate stable doodle instances — only computed once
  const instances = useMemo(() => {
    const r = seededRng(77)
    return Array.from({ length: 32 }, (_, i) => {
      const sym    = SYMBOLS[Math.floor(r() * SYMBOLS.length)]
      const color  = COLORS[Math.floor(r() * COLORS.length)]
      const size   = 9 + Math.floor(r() * 14)           // 9–22px
      const x      = 2 + r() * 96                        // 2–98vw
      const y      = 2 + r() * 96                        // 2–98vh
      const dur    = 14 + r() * 24                       // 14–38s
      const delay  = -(r() * dur)                        // start mid-cycle
      const drift  = (r() - 0.5) * 80                   // ±40px horizontal
      const rotAmt = (r() - 0.5) * 40                   // ±20deg
      const opacity = 0.10 + r() * 0.20                  // 0.10–0.30
      return { sym: sym.sym, family: sym.family, color, size, x, y, dur, delay, drift, rotAmt, opacity, i }
    })
  }, [])

  // Global opacity driven by scroll (elements reveal as you scroll)
  const globalOpacity = Math.max(0.25, Math.min(1.2, scrollPct * 1.5 + 0.25))

  return (
    <>
      <div className="floating-doodles" aria-hidden="true">
        {instances.map(({ sym, family, color, size, x, y, dur, delay, drift, rotAmt, opacity, i }) => (
          <span
            key={i}
            className={`fd-el ${family === 'mono' ? 'fd-mono' : 'fd-star'}`}
            style={{
              left: `${x}%`,
              top:  `${y}%`,
              fontSize: `${size}px`,
              color,
              opacity: opacity * globalOpacity,
              animationDuration: `${dur}s`,
              animationDelay:    `${delay}s`,
              '--drift':  `${drift}px`,
              '--rot':    `${rotAmt}deg`,
            }}
          >
            {sym}
          </span>
        ))}
      </div>

      {/* Scroll unlock badge */}
      <div className={`painting-badge ${isUnlocked ? 'pb-unlocked' : 'pb-locked'}`}>
        {isUnlocked ? (
          <div className="pb-revealed">
            <span className="pb-title">✦ unlocked ✦</span>
          </div>
        ) : (
          <div className="pb-hint">
            <span className="pb-arrow">✦</span>
            <span className="pb-text">scroll to unlock</span>
          </div>
        )}
      </div>
    </>
  )
}
