import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faGithub }   from '@fortawesome/free-brands-svg-icons/faGithub'
import { faEnvelope, faBookOpen } from '@fortawesome/free-solid-svg-icons'
import TrainingTerminal from './TrainingTerminal'
import ProjectCube from './ProjectCube'
import { ALL_PROJECTS } from '../../data/projects'
import './index.scss'

const Hero = () => {
  const navigate = useNavigate()
  const [ready, setReady] = useState(false)
  const onDone = useCallback(() => setReady(true), [])

  const scrollTo = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <section id="hero" className="hero-section">
      <h1 className="sr-only">Dhyani Soni — CS and AI student at NJIT, AI/ML Fellow at Cornell Tech</h1>

      {/* ── Left — training run ── */}
      <div className="hero-content">
        <TrainingTerminal onDone={onDone} />

        <div className={`hero-after ${ready ? 'visible' : ''}`}>
          <div className="hero-actions">
            {/* Same terminal-style buttons as the Contact section */}
            <a href="/portfolio/resume.pdf" target="_blank" rel="noopener noreferrer" className="contact-btn">
              <span className="resume-icon">{'▶'}</span>
              <span>{'[ run_resume ]'}</span>
            </a>
            <a href="https://github.com/dhy-ani" target="_blank" rel="noopener noreferrer" className="contact-btn">
              <FontAwesomeIcon icon={faGithub} style={{ color: '#ffffff' }} />
              <span>{'[ github ]'}</span>
            </a>
            <button type="button" className="contact-btn" onClick={() => scrollTo('contact')}>
              <FontAwesomeIcon icon={faEnvelope} style={{ color: '#28f0f0' }} />
              <span>{'[ get_in_touch ]'}</span>
            </button>
            <button type="button" className="contact-btn" onClick={() => navigate('/blogs')}>
              <FontAwesomeIcon icon={faBookOpen} style={{ color: '#c4b5fd' }} />
              <span>{'[ read_blog ]'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Right — the project cube ── */}
      <div className="hero-cube-area visible">
        <ProjectCube projects={ALL_PROJECTS} />
      </div>

      <div className="hero-scroll-hint" aria-hidden="true">
        <div className="scroll-line" />
        <span>scroll</span>
      </div>
    </section>
  )
}

export default Hero
