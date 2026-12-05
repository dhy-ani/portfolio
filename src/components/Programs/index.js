import { useRef, useEffect } from 'react'
import './index.scss'

const logo = file => `${process.env.PUBLIC_URL}/logos/${file}`

const PROGRAMS = [
  {
    name: 'AI Studio Industry Project',
    org: 'Break Through Tech AI · Cornell Tech × American Express',
    period: 'Aug 2026 – Mar 2027',
    logo: logo('btt.png'),
    logoAlt: 'Break Through Tech',
    desc: 'Year-long AI fellowship. Leading an ML project from problem framing to a production-ready model.',
  },
  {
    name: 'Deep Learning with NVIDIA',
    org: 'Rewriting the Code · NVIDIA Deep Learning Institute',
    period: 'In progress',
    logo: logo('rtc.png'),
    logoAlt: 'Rewriting the Code',
    desc: 'Hands-on deep learning courses through NVIDIA’s Deep Learning Institute.',
  },
  {
    name: 'Women in Computing Society',
    org: 'WiCS · NJIT',
    period: 'Member',
    logo: logo('wics.jpg'),
    logoAlt: 'NJIT Women in Computing Society',
    desc: 'Community of women in computing at NJIT.',
  },
  {
    name: 'Intermediate Technical Interview Prep',
    org: 'CodePath',
    period: 'Completed',
    logo: logo('codepath.png'),
    logoAlt: 'CodePath',
    desc: 'Selective course on problem-solving patterns, algorithm design, and interview fluency.',
  },
]

const Programs = () => {
  const listRef  = useRef(null)
  const titleRef = useRef(null)

  useEffect(() => {
    const els = [titleRef.current, listRef.current].filter(Boolean)
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('scroll-revealed'); obs.unobserve(e.target) }
      }),
      { threshold: 0.15 }
    )
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return (
    <section id="programs" className="programs-section section">
      <div className="section-inner">
        <div className="terminal-label">&gt; load_programs()</div>
        <div ref={titleRef} className="scroll-reveal">
          <h2 className="section-title">Programs</h2>
        </div>

        <ul ref={listRef} className="prog-list scroll-reveal">
          {PROGRAMS.map(({ name, org, period, logo, logoAlt, desc }) => (
            <li key={name} className="prog-row">
              <img className="prog-logo" src={logo} alt={logoAlt} width="40" height="40" loading="lazy" />
              <div className="prog-text">
                <div className="prog-top">
                  <h3 className="prog-name">{name}</h3>
                  <span className="prog-period">{period}</span>
                </div>
                <p className="prog-org">{org}</p>
                <p className="prog-desc">{desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default Programs
