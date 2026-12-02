import { useEffect, useRef, useState } from 'react'
import './ProjectCube.scss'

// A project cube you can spin, drag, pause, and step through.
// Rotation lives in a ref and is written straight to the DOM each frame,
// so auto-spin and dragging never re-render React.

// Cube rotation that puts face i flat toward the viewer
const VIEWS = [
  { x: 0,   y: 0    },  // front
  { x: 0,   y: -90  },  // right
  { x: 0,   y: -180 },  // back
  { x: 0,   y: 90   },  // left
  { x: -90, y: 0    },  // top
  { x: 90,  y: 0    },  // bottom
]

const AUTO_SPEED = 0.45   // deg per frame while playing
const AUTO_TILT  = -14    // resting tilt while playing
const DRAG_GAIN  = 0.45   // deg per pixel dragged

const linkFor = (p, kind) => p.links?.find(l => l.label.includes(kind))?.url
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Which face is closest to the viewer for a given rotation
const faceAt = ({ x, y }) => {
  const nx = ((x % 360) + 540) % 360 - 180
  if (nx <= -45 && nx >= -135) return 4
  if (nx >= 45 && nx <= 135) return 5
  const ny = ((y % 360) + 360) % 360
  return [0, 3, 2, 1][Math.round(ny / 90) % 4]
}

const ProjectCube = ({ projects }) => {
  const faces    = projects.slice(0, 6)
  const cubeRef  = useRef(null)
  const rot      = useRef({ x: AUTO_TILT, y: 0 })
  const drag     = useRef(null)
  const moved    = useRef(false)
  const [playing, setPlaying] = useState(() => !reduced())
  const [current, setCurrent] = useState(0)
  const [snapping, setSnapping] = useState(false)
  const [grabbing, setGrabbing] = useState(false)
  const playingRef = useRef(playing)
  playingRef.current = playing

  const paint = () => {
    const { x, y } = rot.current
    if (cubeRef.current) cubeRef.current.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`
    const f = faceAt(rot.current)
    setCurrent(c => (c === f ? c : f))
  }

  // Auto-spin loop
  useEffect(() => {
    let id
    const tick = () => {
      if (playingRef.current && !drag.current) {
        rot.current.y -= AUTO_SPEED
        rot.current.x += (AUTO_TILT - rot.current.x) * 0.03
        paint()
      }
      id = requestAnimationFrame(tick)
    }
    paint()
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [])

  const goTo = i => {
    const n = (i + faces.length) % faces.length
    const t = VIEWS[n]
    const { y } = rot.current
    setPlaying(false)
    setSnapping(true)
    rot.current = { x: t.x, y: t.y + 360 * Math.round((y - t.y) / 360) }
    paint()
    setTimeout(() => setSnapping(false), 650)
  }

  // Drag to rotate
  const onPointerDown = e => {
    if (e.button !== 0) return
    drag.current = { px: e.clientX, py: e.clientY }
    moved.current = false
    setGrabbing(true)
    setPlaying(false)
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = e => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.px, dy = e.clientY - d.py
    if (Math.abs(dx) + Math.abs(dy) > 3) moved.current = true
    d.px = e.clientX; d.py = e.clientY
    rot.current.y += dx * DRAG_GAIN
    rot.current.x = Math.max(-90, Math.min(90, rot.current.x - dy * DRAG_GAIN))
    paint()
  }
  const onPointerUp = () => { drag.current = null; setGrabbing(false) }

  // A drag that ends on a face shouldn't open its link
  const onClickCapture = e => { if (moved.current) { e.preventDefault(); moved.current = false } }

  const onKeyDown = e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1) }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); goTo(current - 1) }
    if (e.key === ' ' && e.target === e.currentTarget) { e.preventDefault(); setPlaying(p => !p) }
  }

  return (
    <div className="pc">
      <div
        className={`pc-stage ${grabbing ? 'is-grabbing' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={onClickCapture}
        onKeyDown={onKeyDown}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects cube. Drag to rotate, or use the arrow keys."
      >
        <div ref={cubeRef} className={`pc-cube ${snapping ? 'is-snapping' : ''}`}>
          {faces.map((p, i) => (
            <a key={p.title}
               className={`pc-face pc-face-${i + 1}`}
               href={linkFor(p, 'source') || linkFor(p, 'demo')}
               target="_blank" rel="noopener noreferrer"
               draggable={false}
               tabIndex={i === current ? 0 : -1}
               aria-hidden={i === current ? undefined : true}>
              <span className="cube-cat">{p.category}</span>
              <span className="cube-title">{p.title}</span>
              <span className="cube-line">{p.headline}</span>
              <span className="cube-link">View on GitHub ↗</span>
            </a>
          ))}
        </div>
      </div>

      <div className="pc-controls">
        <button type="button" className="pc-btn" onClick={() => goTo(current - 1)} aria-label="Previous project">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>
        </button>
        <button type="button" className="pc-btn" onClick={() => setPlaying(p => !p)}
                aria-label={playing ? 'Pause spinning' : 'Resume spinning'}>
          {playing
            ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 3.5v9M10.5 3.5v9" /></svg>
            : <svg viewBox="0 0 16 16" aria-hidden="true" className="is-fill"><path d="M5 3l8 5-8 5z" /></svg>}
        </button>
        <button type="button" className="pc-btn" onClick={() => goTo(current + 1)} aria-label="Next project">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
        </button>
        <span className="pc-status" aria-live="polite">
          <span className="pc-count">{current + 1} / {faces.length}</span>
          <span className="pc-name">{faces[current]?.title}</span>
        </span>
      </div>
      <p className="pc-hint">Drag to rotate · click a face to open it</p>
    </div>
  )
}

export default ProjectCube
