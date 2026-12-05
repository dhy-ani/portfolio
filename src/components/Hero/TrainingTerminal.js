import { useEffect, useRef, useState } from 'react'
import './TrainingTerminal.scss'

// A training run that tells the story: each epoch is a role.
// Lines reveal in order; epoch bars fill like tqdm. The last epoch is
// the current role, so it stays "running".

const COMMAND = 'python train.py --model dhyani-soni --epochs 4'

const SCRIPT = [
  { t: 'log',  ts: '09:41:07', lvl: 'INFO', msg: 'Loading dataset: njit/cs-ai · Albert Dorman Honors College' },
  { t: 'log',  ts: '09:41:08', lvl: 'INFO', msg: 'Model: Dhyani Soni · CS + AI · device: cuda:0' },
  { t: 'log',  ts: '09:41:08', lvl: 'INFO', msg: 'Objective: build AI that actually ships' },
  { t: 'gap' },
  { t: 'epoch', n: 1, label: 'UX research · NJIT',          loss: '0.842', note: '3 storyboards shipped' },
  { t: 'epoch', n: 2, label: 'CNALab research · NJIT',      loss: '0.517', note: '1st place · Honors Research Forum' },
  { t: 'epoch', n: 3, label: 'Agentic AI · TCS',            loss: '0.284', note: 'review time 2 hrs → 15 s' },
  { t: 'epoch', n: 4, label: 'AI Studio · Cornell Tech × AmEx', loss: '0.193', note: 'leading a team of 6', live: true },
  { t: 'gap' },
  { t: 'log',  ts: '09:43:52', lvl: 'INFO', msg: 'val_gpa=3.63  research_rank=1  status=open_to_opportunities' },
]

const EPOCHS   = SCRIPT.filter(s => s.t === 'epoch').length
const BAR_LEN  = 24
const LIVE_PCT = 0.62
const reduced  = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const bar = pct => {
  const full = Math.floor(pct * BAR_LEN)
  return '━'.repeat(full) + (full < BAR_LEN ? '╸' : '') + ' '.repeat(Math.max(BAR_LEN - full - 1, 0))
}

const Epoch = ({ n, label, loss, note, pct, live }) => {
  const done = pct >= 1
  return (
    <div className="tt-epoch">
      <div className="tt-row">
        <span className="tt-dim">Epoch {n}/{EPOCHS}</span>
        <span className={`tt-bar ${done ? 'is-done' : ''}`}>{bar(pct)}</span>
        <span className="tt-num">{String(Math.round(pct * 100)).padStart(3)}%</span>
        <span className="tt-dim">loss</span>
        <span className="tt-num">{pct > 0.15 ? loss : '—'}</span>
      </div>
      <div className="tt-row tt-sub">
        <span className="tt-label">{label}</span>
        {(done || live) && pct > 0.5 && <span className="tt-note">{note}</span>}
        {live && <span className="tt-running">running</span>}
      </div>
    </div>
  )
}

const TrainingTerminal = ({ onDone }) => {
  const [typed, setTyped]   = useState(0)
  const [shown, setShown]   = useState(0)          // script lines revealed
  const [pcts, setPcts]     = useState({})         // epoch n → progress 0..1
  const doneRef             = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    if (reduced()) {
      setTyped(COMMAND.length)
      setShown(SCRIPT.length)
      setPcts(Object.fromEntries(SCRIPT.filter(s => s.t === 'epoch').map(s => [s.n, s.live ? LIVE_PCT : 1])))
      doneRef.current?.()
      return
    }

    const timers = []
    const at = (ms, fn) => timers.push(setTimeout(fn, ms))
    let t = 400

    // type the command
    for (let i = 1; i <= COMMAND.length; i++) { at(t, () => setTyped(i)); t += 22 + Math.random() * 30 }
    t += 350

    // reveal script
    SCRIPT.forEach((step, idx) => {
      at(t, () => setShown(idx + 1))
      if (step.t === 'epoch') {
        const target = step.live ? LIVE_PCT : 1
        const ticks  = 18
        for (let k = 1; k <= ticks; k++) {
          at(t + k * 40, () => setPcts(p => ({ ...p, [step.n]: (k / ticks) * target })))
        }
        t += ticks * 40 + 160
      } else {
        t += step.t === 'gap' ? 60 : 180
      }
    })
    at(t, () => doneRef.current?.())

    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <div className="tt" role="img" aria-label="Terminal running a training script where each epoch is one of Dhyani's roles">
      <div className="tt-chrome" aria-hidden="true">
        <div className="tt-tab">
          <span className="tt-tab-icon">&gt;_</span>
          <span className="tt-tab-title">Windows PowerShell</span>
          <svg className="tt-tab-x" viewBox="0 0 10 10"><path d="M2 2l6 6M8 2l-6 6" /></svg>
        </div>
        <span className="tt-newtab">+</span>
        <svg className="tt-drop" viewBox="0 0 10 10"><path d="M2 4l3 3 3-3" /></svg>
        <div className="tt-controls">
          <span><svg viewBox="0 0 10 10"><path d="M1 5h8" /></svg></span>
          <span><svg viewBox="0 0 10 10"><rect x="1.5" y="1.5" width="7" height="7" /></svg></span>
          <span className="is-close"><svg viewBox="0 0 10 10"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" /></svg></span>
        </div>
      </div>

      <div className="tt-body">
        <div className="tt-row tt-row-tight">
          <span className="tt-prompt">PS C:\portfolio&gt;</span>{' '}
          <span className="tt-cmd">{COMMAND.slice(0, typed)}</span>
          {shown === 0 && <span className="tt-caret" />}
        </div>

        {SCRIPT.slice(0, shown).map((s, i) => {
          if (s.t === 'gap') return <div key={i} className="tt-gap" />
          if (s.t === 'epoch') return <Epoch key={i} {...s} pct={pcts[s.n] || 0} />
          return (
            <div key={i} className="tt-row">
              <span className="tt-dim">[{s.ts}]</span>
              <span className="tt-info">{s.lvl}</span>
              <span>{s.msg}</span>
            </div>
          )
        })}

        {shown === SCRIPT.length && <span className="tt-caret is-end" />}
      </div>
    </div>
  )
}

export default TrainingTerminal
