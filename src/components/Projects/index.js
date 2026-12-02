import { useState, useEffect, useRef, useCallback } from 'react'
import GraphCanvas from '../GraphCanvas'
import { NODE_TYPES } from '../../data/resumeGraph'
import { TECH_ICON_MAP } from '../../data/techIcons'
import { ALL_PROJECTS } from '../../data/projects'
import './index.scss'


const SLICE_COLORS = [
  'rgba(107,47,160,0.28)',
  'rgba(221,227,232,0.18)',
  'rgba(232,160,32,0.24)',
  'rgba(86,28,36,0.28)',
  'rgba(160,110,210,0.22)',
  'rgba(200,215,225,0.20)',
  'rgba(220,140,20,0.22)',
]

const CX = 150, CY = 150, R = 130
const N = ALL_PROJECTS.length
const DEG_SLICE = 360 / N

function slicePath(i) {
  const a = (2 * Math.PI) / N
  const s = i * a - Math.PI / 2
  const e = s + a
  return [
    `M ${CX} ${CY}`,
    `L ${(CX + R * Math.cos(s)).toFixed(1)} ${(CY + R * Math.sin(s)).toFixed(1)}`,
    `A ${R} ${R} 0 0 1 ${(CX + R * Math.cos(e)).toFixed(1)} ${(CY + R * Math.sin(e)).toFixed(1)}`,
    'Z'
  ].join(' ')
}

function labelPos(i) {
  const a = (2 * Math.PI) / N
  const mid = i * a - Math.PI / 2 + a / 2
  const lr = R * 0.62
  return {
    x: CX + lr * Math.cos(mid),
    y: CY + lr * Math.sin(mid),
    rot: (mid * 180 / Math.PI) + 90,
  }
}

// ── Modal ────────────────────────────────────────────────────────────────
const ProjectModal = ({ project, onClose }) => {
  const [graphOpen, setGraphOpen] = useState(false)

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    // slight delay so graph mounts after modal animates in
    const t = setTimeout(() => setGraphOpen(true), 300)
    return () => { document.removeEventListener('keydown', onKey); clearTimeout(t) }
  }, [onClose])

  if (!project) return null

  return (
    <div className="pm-overlay" onClick={onClose}>
      <div className="pm-card" onClick={e => e.stopPropagation()}>
        <button className="pm-close" onClick={onClose} aria-label="Close">✕</button>

        <div className="pm-header">
          <span className="pm-icon">{project.icon}</span>
          <div className="pm-meta">
            {project.badge && <div className="pm-badge">{project.badge}</div>}
            <h3 className="pm-title">{project.title}</h3>
            <span className="pm-category">{'// '}{project.category}</span>
          </div>
        </div>

        <p className="pm-headline">{project.headline}</p>

        <ul className="pm-bullets">
          {project.bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>

        <div className="pm-iiu">
          <div className="pm-iiu-item">
            <span className="pm-iiu-label">✦ inspiration</span>
            <p className="pm-iiu-text">{project.inspiration}</p>
          </div>
          <div className="pm-iiu-item">
            <span className="pm-iiu-label">◈ impact</span>
            <p className="pm-iiu-text">{project.impact}</p>
          </div>
          <div className="pm-iiu-item">
            <span className="pm-iiu-label">→ who uses it</span>
            <p className="pm-iiu-text">{project.use}</p>
          </div>
        </div>

        <div className="pm-tech">
          {project.tech.map(t => {
            const Icon = TECH_ICON_MAP[t]
            return (
              <span key={t} className="tech-tag">
                {Icon && <Icon className="tech-icon" aria-hidden="true" />}
                {t}
              </span>
            )
          })}
        </div>

        <div className="pm-links">
          {project.links.map(({ label, url }) => (
            <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="pm-link">
              {label}
            </a>
          ))}
        </div>

        <div className="pm-graph-section">
          <div className="pm-graph-header">
            <span className="pm-graph-label">{'> '} knowledge graph</span>
            <span className="pm-graph-hint">drag nodes to explore</span>
          </div>
          <div className="pm-graph-canvas">
            {graphOpen && <GraphCanvas graphKey={project.title} />}
          </div>
          <div className="pm-graph-legend">
            {Object.entries(NODE_TYPES).map(([type, { color }]) => (
              <span key={type} className="legend-item">
                <span className="legend-dot" style={{ background: color }} />
                {type}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Spin Wheel ───────────────────────────────────────────────────────────
const SpinWheel = ({ onSelect }) => {
  const [wheelRot, setWheelRot] = useState(0)
  const [spinning, setSpinning]  = useState(false)
  const [landed, setLanded]      = useState(null)

  const spin = useCallback(() => {
    if (spinning) return
    setLanded(null)
    setSpinning(true)
    const extra  = 360 * 7 + Math.random() * 360
    const newRot = wheelRot + extra
    setWheelRot(newRot)
    setTimeout(() => {
      const norm = ((newRot % 360) + 360) % 360
      const idx  = Math.floor(((360 - norm) % 360) / DEG_SLICE) % N
      const picked = ALL_PROJECTS[idx]
      setSpinning(false)
      setLanded(picked)
      // slight pause so the wheel settles before modal appears
      setTimeout(() => onSelect(picked), 420)
    }, 4800)
  }, [spinning, wheelRot, onSelect])

  return (
    <div className="spin-wrap">
      {/* Pointer */}
      <div className="spin-pointer">▼</div>

      <div className="spin-svg-wrap">
        <svg viewBox="0 0 300 300" className="spin-svg" aria-label="Project spin wheel">
          {/* Outer ring glow */}
          <circle cx={CX} cy={CY} r={R + 4} fill="none" stroke="rgba(199,183,163,0.20)" strokeWidth="2" />

          {/* Slices */}
          <g
            style={{
              transform: `rotate(${wheelRot}deg)`,
              transformOrigin: `${CX}px ${CY}px`,
              transition: spinning
                ? 'transform 4.8s cubic-bezier(0.05, 0.85, 0.15, 1.0)'
                : 'none',
            }}
          >
            {ALL_PROJECTS.map((proj, i) => {
              const lp = labelPos(i)
              return (
                <g key={proj.title}>
                  <path
                    d={slicePath(i)}
                    fill={SLICE_COLORS[i]}
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="1"
                  />
                  <text
                    x={lp.x}
                    y={lp.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="18"
                    transform={`rotate(${lp.rot},${lp.x},${lp.y})`}
                  >
                    {proj.icon}
                  </text>
                </g>
              )
            })}
            {/* Center hub */}
            <circle cx={CX} cy={CY} r={28} fill="rgba(24,13,16,0.97)" stroke="rgba(109,41,50,0.45)" strokeWidth="1.5" />
          </g>

          {/* Center label (non-rotating) */}
          <text x={CX} y={CY - 4} textAnchor="middle" dominantBaseline="middle" fontSize="9"
            fontFamily="monospace" fill="rgba(199,183,163,0.9)" letterSpacing="0.05em">
            {spinning ? 'spinning' : 'spin'}
          </text>
          <text x={CX} y={CY + 7} textAnchor="middle" dominantBaseline="middle" fontSize="9"
            fontFamily="monospace" fill="rgba(199,183,163,0.55)" letterSpacing="0.04em">
            {spinning ? '...' : 'wheel'}
          </text>
        </svg>
      </div>

      <button className={`spin-btn ${spinning ? 'spinning' : ''}`} onClick={spin} disabled={spinning}>
        {spinning ? '✦ spinning ✦' : '✦ spin ✦'}
      </button>

      {landed && !spinning && (
        <div className="spin-result">
          <span className="spin-result-icon">{landed.icon}</span>
          <span className="spin-result-name">{landed.title}</span>
        </div>
      )}
    </div>
  )
}

// ── Section ──────────────────────────────────────────────────────────────
const Projects = () => {
  const [modal, setModal]   = useState(null)
  const [view, setView]     = useState('spin') // 'spin' | 'browse'
  const titleRef = useRef(null)

  useEffect(() => {
    const el = titleRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { el.classList.add('scroll-revealed'); obs.unobserve(el) }
      },
      { threshold: 0.2 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const openModal  = useCallback((proj) => setModal(proj), [])
  const closeModal = useCallback(() => setModal(null), [])

  return (
    <section id="projects" className="projects-section section">
      <div className="section-inner">
        <div className="terminal-label">&gt; projects()</div>

        <div ref={titleRef} className="scroll-reveal">
          <h2 className="section-title">Pick a Project</h2>
        </div>

        {/* Toggle */}
        <div className="view-toggle">
          <button
            className={`vt-btn ${view === 'spin' ? 'vt-active' : ''}`}
            onClick={() => setView('spin')}
          >
            🎡 spin wheel
          </button>
          <button
            className={`vt-btn ${view === 'browse' ? 'vt-active' : ''}`}
            onClick={() => setView('browse')}
          >
            ✦ browse all
          </button>
        </div>

        {/* Spin view */}
        {view === 'spin' && (
          <div className="projects-centered">
            <SpinWheel onSelect={openModal} />
          </div>
        )}

        {/* Browse view */}
        {view === 'browse' && (
          <div className="manual-grid-full">
            {ALL_PROJECTS.map((proj) => (
              <button
                key={proj.title}
                className="manual-btn"
                onClick={() => openModal(proj)}
              >
                <span className="manual-icon">{proj.icon}</span>
                <span className="manual-name">{proj.title}</span>
                <span className="manual-cat">{proj.category}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {modal && <ProjectModal project={modal} onClose={closeModal} />}
    </section>
  )
}

export default Projects
