import { useRef, useEffect } from 'react'
import './index.scss'

const PROGRAMS = [
  {
    name: 'AI Studio Industry Project',
    org: 'Break Through Tech AI · Cornell Tech',
    sponsor: 'American Express',
    period: 'Aug 2026 – Mar 2027',
    color: '#60a5fa',
    tag: 'AI Fellowship',
    initials: 'CT',
    desc: 'Selected nationally from 4,000+ applicants for a year-long AI Fellowship. Leading an industry-sponsored ML project with American Express — from problem framing and data pipelines through model evaluation and delivery of a production-ready AI product.',
    skills: ['Machine Learning', 'Python', 'Data Pipelines', 'Model Evaluation', 'Product Delivery'],
  },
  {
    name: 'Intermediate Technical Interview Prep',
    org: 'CodePath',
    sponsor: null,
    period: 'Completed',
    color: '#34d399',
    tag: 'Adaptive Curriculum',
    initials: 'CP',
    desc: 'Selective intermediate-level course focused on problem-solving patterns, algorithm design, and coding interview fluency. The curriculum adapts to your level as you progress.',
    skills: ['Data Structures', 'Algorithms', 'Problem Solving', 'Interview Prep'],
  },
]

const ProgramCard = ({ name, org, sponsor, period, color, tag, initials, desc, skills, delay = 0 }) => {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { el.classList.add('scroll-revealed'); obs.unobserve(el) }
      },
      { threshold: 0.12 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className="program-card scroll-reveal"
      style={{ transitionDelay: `${delay}ms`, '--p-color': color }}
    >
      <div className="prog-glow" />
      <div className="prog-inner">
        <div className="prog-left">
          <div className="prog-badge" style={{ color, borderColor: `${color}40`, background: `${color}12` }}>
            {initials}
          </div>
          <div className="prog-line" style={{ background: `${color}30` }} />
        </div>
        <div className="prog-body">
          <div className="prog-head">
            <div className="prog-meta">
              <span className="prog-org">{org}</span>
              <span className="prog-sep">·</span>
              <span className="prog-period">{period}</span>
            </div>
            <span className="prog-tag" style={{ color, borderColor: `${color}50`, background: `${color}10` }}>{tag}</span>
          </div>
          <h3 className="prog-name">{name}</h3>
          {sponsor && (
            <p className="prog-sponsor">
              <span className="prog-sponsor-label">Industry Partner</span>
              <span className="prog-sponsor-name" style={{ color }}>{sponsor}</span>
            </p>
          )}
          <p className="prog-desc">{desc}</p>
          <div className="prog-skills">
            {skills.map(s => (
              <span key={s} className="prog-skill" style={{ color, borderColor: `${color}40`, background: `${color}08` }}>{s}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const Programs = () => {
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
    <section id="programs" className="programs-section section">
      <div className="section-inner">
        <div className="terminal-label">&gt; load_programs()</div>
        <div ref={titleRef} className="scroll-reveal">
          <h2 className="section-title">Programs</h2>
        </div>
        <div className="programs-list">
          {PROGRAMS.map((p, i) => (
            <ProgramCard key={p.name} {...p} delay={i * 140} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default Programs
