import { useState, useRef, useEffect } from 'react'
import useScrollReveal from '../../hooks/useScrollReveal'
import './index.scss'

const API_URL = process.env.REACT_APP_TWIN_API_URL || ''

const SUGGESTIONS = [
  'What are you currently building?',
  'Tell me about your AI research.',
  'What projects are you most proud of?',
  "What's your experience with agentic AI?",
]

const Avatar = ({ size = 'sm' }) => (
  <div className={`ds-avatar ds-avatar--${size}`}>
    <span>DS</span>
  </div>
)

const DigitalTwin = ({ embedded = false }) => {
  const titleRef    = useScrollReveal(0.2)
  const wrapRef     = useScrollReveal(0.1)
  const messagesRef = useRef(null)
  const inputRef    = useRef(null)

  const [input,    setInput]    = useState('')
  const [messages, setMessages] = useState([])
  const [history,  setHistory]  = useState([])
  const [loading,  setLoading]  = useState(false)

  useEffect(() => {
    const el = messagesRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, loading])

  const send = async (text) => {
    const msg = (text || input).trim()
    if (!msg || loading) return

    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    inputRef.current?.focus()

    if (!API_URL) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: "I'm still being set up — the backend deploys soon. Feel free to explore the portfolio or reach out directly in the meantime!"
        }])
        setLoading(false)
      }, 800)
      return
    }

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history }),
      })
      if (!res.ok) throw new Error(res.status)
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }])
      setHistory(prev => [
        ...prev,
        { role: 'user', content: msg },
        { role: 'assistant', content: data.response },
      ])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Having a little trouble connecting right now. Try again in a moment!"
      }])
    } finally {
      setLoading(false)
    }
  }

  const onKey = e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  const hasChat = messages.length > 0 || loading

  const card = (
        <div ref={wrapRef} className="scroll-reveal twin-wrap">

      {/* ── Person header ── */}
      <div className="twin-header">
        <div className="twin-header-person">
          <Avatar size="md" />
          <div className="twin-header-info">
            <span className="twin-person-name">Dhyani Soni</span>
            <span className="twin-person-role">AI Engineer · Researcher · Builder</span>
          </div>
        </div>
        <div className="twin-online">
          <span className="twin-online-dot" />
          <span className="twin-online-label">Active now</span>
        </div>
      </div>

      {/* ── Welcome state ── */}
      {!hasChat && (
        <div className="twin-welcome">
          <Avatar size="lg" />
          <p className="twin-welcome-name">Hey, I'm Dhyani</p>
          <p className="twin-welcome-sub">
            Ask me about my projects, research, experience — or just say hi.
          </p>
          <div className="twin-suggestions">
            {SUGGESTIONS.map(s => (
              <button key={s} className="twin-chip" onClick={() => send(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Messages ── */}
      {hasChat && (
        <div className="twin-messages" ref={messagesRef}>
          {messages.map((m, i) => (
            <div key={i} className={`twin-msg twin-msg--${m.role}`}>
              {m.role === 'assistant' && <Avatar size="xs" />}
              <p className="twin-bubble">{m.content}</p>
            </div>
          ))}

          {loading && (
            <div className="twin-msg twin-msg--assistant">
              <Avatar size="xs" />
              <span className="twin-typing">
                <span /><span /><span />
              </span>
            </div>
          )}
        </div>
      )}

      {/* ── Input ── */}
      <div className="twin-input-row">
        <input
          ref={inputRef}
          className="twin-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKey}
          placeholder="Message Dhyani..."
          disabled={loading}
          autoComplete="off"
        />
        <button
          className="twin-send"
          onClick={() => send()}
          disabled={loading || !input.trim()}
          title="Send"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M14 8L2 2l2 6-2 6 12-6z" fill="currentColor"/>
          </svg>
        </button>
      </div>

    </div>
  )

  if (embedded) return card

  return (
    <section id="digital-twin" className="twin-section section">
      <div className="section-inner">

        <div ref={titleRef} className="scroll-reveal twin-section-hdr">
          <div className="terminal-label">&gt; start_conversation()</div>
          <h2 className="section-title">Talk to Dhyani</h2>
          <p className="twin-intro">
            Ask my AI twin anything about my work, research, or what I'm building.
            If it doesn't know, I get pinged directly.
          </p>
        </div>

        {card}
      </div>
    </section>
  )
}

export default DigitalTwin
