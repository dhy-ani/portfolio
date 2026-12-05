import { useState, useRef, useEffect } from 'react'
import GraphCanvas from '../GraphCanvas'
import { NODE_TYPES } from '../../data/resumeGraph'
import { TECH_ICON_MAP } from '../../data/techIcons'
import { ROLES } from '../../data/experience'
import ExperienceViz from './ExperienceViz'
import './index.scss'

const BeforeAfter = ({ before, after, ratio }) => (
  <div className="exp-ba" aria-label={`Before ${before}, after ${after}`}>
    <div className="exp-ba-row">
      <span className="exp-ba-tag">Before</span>
      <span className="exp-ba-track"><span className="exp-ba-bar is-before" /></span>
      <span className="exp-ba-val">{before}</span>
    </div>
    <div className="exp-ba-row">
      <span className="exp-ba-tag">After</span>
      <span className="exp-ba-track">
        <span className="exp-ba-bar is-after" style={{ width: `${Math.max(ratio * 100, 1)}%` }} />
      </span>
      <span className="exp-ba-val">{after}</span>
    </div>
  </div>
)

const ExperienceCard = ({
  title, company, period, color, metric, facts, beforeAfter,
  summary, daily, skills, points, articleLink, delay = 0,
}) => {
  const ref = useRef(null)
  const [open,    setOpen]    = useState(false)
  const [flipped, setFlipped] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { el.classList.add('scroll-revealed'); obs.unobserve(el) }
      },
      { threshold: 0.1 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <article
      ref={ref}
      className="exp-card scroll-reveal"
      style={{ transitionDelay: `${delay}ms`, '--accent': color }}
    >
      <div className="exp-rail" aria-hidden="true">
        <span className="exp-dot" />
        <span className="exp-line" />
      </div>

      <div className="exp-flip">
        <div className={`exp-inner ${flipped ? 'flipped' : ''}`}>

          {/* Front */}
          <div className="exp-front">
            <header className="exp-head">
              <div>
                <h3 className="exp-title">{title}</h3>
                <p className="exp-company">{company}</p>
              </div>
              <span className="exp-period">{period}</span>
            </header>

            <div className="exp-impact">
              <div className="exp-metric">
                <span className="exp-metric-value">{metric.value}</span>
                <span className="exp-metric-label">{metric.label}</span>
              </div>
              {beforeAfter
                ? <BeforeAfter {...beforeAfter} />
                : facts?.length > 0 && (
                  <ul className="exp-facts">
                    {facts.map(f => <li key={f}>{f}</li>)}
                  </ul>
                )}
            </div>

            <dl className="exp-summary">
              {Object.entries(summary).map(([k, v]) => (
                <div key={k} className="exp-summary-item">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>

            {daily?.length > 0 && (
              <div className="exp-daily">
                <h4 className="exp-daily-h">Day to day</h4>
                <ul>
                  {daily.map(d => <li key={d}>{d}</li>)}
                </ul>
              </div>
            )}

            {open && (
              <ul className="exp-points">
                {points.map((p, i) => <li key={i}>{p}</li>)}
              </ul>
            )}

            <footer className="exp-foot">
              <div className="exp-skills">
                {skills.map(s => {
                  const Icon = TECH_ICON_MAP[s]
                  return (
                    <span key={s} className="exp-skill">
                      {Icon && <Icon className="exp-skill-icon" aria-hidden="true" />}
                      {s}
                    </span>
                  )
                })}
              </div>
              <div className="exp-actions">
                {articleLink && (
                  <a href={articleLink} target="_blank" rel="noopener noreferrer" className="exp-link">
                    News coverage ↗
                  </a>
                )}
                <button type="button" className="exp-link" onClick={() => setFlipped(true)}>
                  Knowledge graph
                </button>
                <button
                  type="button"
                  className="exp-link"
                  aria-expanded={open}
                  onClick={() => setOpen(o => !o)}
                >
                  {open ? 'Less' : 'Full story'}
                </button>
              </div>
            </footer>
          </div>

          {/* Back — knowledge graph */}
          <div className="exp-back">
            <div className="exp-back-head">
              <span className="exp-back-title">{title}</span>
              <button type="button" className="exp-link" onClick={() => setFlipped(false)}>
                Back
              </button>
            </div>
            <div className="exp-back-canvas">
              {flipped && <GraphCanvas graphKey={title} />}
            </div>
            <div className="exp-back-legend">
              {Object.entries(NODE_TYPES).map(([type, { color: c }]) => (
                <span key={type} className="legend-item">
                  <span className="legend-dot" style={{ background: c }} />
                  {type}
                </span>
              ))}
            </div>
          </div>

        </div>
      </div>
    </article>
  )
}

const Experience = () => {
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

  return (
    <section id="experience" className="experience-section section">
      <div className="section-inner">
        <div className="terminal-label">&gt; run_experience()</div>
        <div ref={titleRef} className="scroll-reveal">
          <h2 className="section-title">Experience</h2>
        </div>
        <ExperienceViz />
        <div className="exp-list">
          {ROLES.map((r, i) => (
            <ExperienceCard key={r.title} {...r} delay={i * 120} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default Experience
