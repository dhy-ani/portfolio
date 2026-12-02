import { TbBallTennis, TbNeedleThread, TbPalette, TbPlane, TbToolsKitchen2, TbLanguage } from 'react-icons/tb'
import useScrollReveal from '../../hooks/useScrollReveal'
import DigitalTwin from '../DigitalTwin'
import Bookshelf from './Bookshelf'
import './index.scss'

// The person, not the résumé: what I like building and what I do for fun.
// Left card mirrors the chat card on the right (same height, radius, surface).

const HOBBIES = [
  { Icon: TbBallTennis,    label: 'Tennis',    note: 'on the court' },
  { Icon: TbNeedleThread,  label: 'Crochet',   note: 'one loop at a time' },
  { Icon: TbPalette,       label: 'Painting',  note: 'off-screen color' },
  { Icon: TbPlane,         label: 'Travel',    note: 'next trip, always' },
  { Icon: TbToolsKitchen2, label: 'Food',      note: 'trying new places' },
  { Icon: TbLanguage,      label: 'Languages', note: 'French, currently' },
]

const About = () => {
  const titleRef = useScrollReveal(0.2)
  const bodyRef  = useScrollReveal(0.15)

  return (
    <section id="about" className="about-section section">
      <div className="section-inner">

        <div className="terminal-label">&gt; load_about()</div>
        <div ref={titleRef} className="scroll-reveal">
          <h2 className="section-title">About me</h2>
        </div>

        <div ref={bodyRef} className="scroll-reveal about-grid">

          {/* ── Left — me as a person ── */}
          <article className="about-card">
            <p className="about-lead">I like building things people actually use.</p>
            <p className="about-body">
              I get most excited when AI meets something human: how someone comes across in a pitch, what actually fits their body, where they want to travel next.
            </p>

            <h3 className="about-h">Off the clock</h3>
            <ul className="about-tiles">
              {HOBBIES.map(({ Icon, label, note }) => (
                <li key={label}>
                  <Icon className="about-tile-icon" aria-hidden="true" />
                  <span className="about-tile-label">{label}</span>
                  <span className="about-tile-note">{note}</span>
                </li>
              ))}
            </ul>

            <p className="about-foot">Learning French. Not consistently, but genuinely.</p>
          </article>

          {/* ── Right — talk to my AI twin ── */}
          <div className="about-right">
            <DigitalTwin embedded />
          </div>

        </div>

        <h2 className="section-title about-shelf-h">Bookshelf</h2>
        <Bookshelf />
      </div>
    </section>
  )
}

export default About
