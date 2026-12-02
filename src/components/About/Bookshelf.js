import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BOOKSHELF } from '../../data/bookshelf'
import './Bookshelf.scss'

// What I study, as spines on a shelf.
// Color = area, solid = done, outlined + bookmark = in progress.
// Click a spine for a popup on what I learned, with a link to the related
// blog post or paper when there is one.

const TYPE_LABEL = {
  course:  'course',
  finance: 'finance',
  health:  'health tech',
  concept: 'concept',
  book:    'book',
  paper:   'paper',
}
const STATUS_LABEL = { done: 'done', reading: 'in progress' }

const HEIGHT = { thin: 150, medium: 180, thick: 220, tall: 260 }
const WIDTH  = { thin: 34,  medium: 42,  thick: 52,  tall: 52 }
const POP_W  = 320

const Spine = ({ item, open, onHover, onOpen }) => (
  <button
    type="button"
    className={`bs-spine is-${item.type} is-${item.status} ${open ? 'is-open' : ''}`}
    style={{ height: HEIGHT[item.size] || 175, width: WIDTH[item.size] || 42 }}
    onMouseEnter={() => onHover(item)}
    onFocus={() => onHover(item)}
    onClick={e => onOpen(item, e.currentTarget)}
    aria-expanded={open}
    aria-label={`${item.title}, ${item.by}, ${TYPE_LABEL[item.type]}, ${STATUS_LABEL[item.status]}. Show what I learned`}
  >
    <span className="bs-spine-title">{item.title}</span>
    {item.status === 'reading' && <span className="bs-bookmark" aria-hidden="true" />}
  </button>
)

const Bookshelf = () => {
  const [hovered, setHovered] = useState(null)
  const [open, setOpen]       = useState(null)   // { item, left }
  const shelfRef = useRef(null)
  const popRef   = useRef(null)

  // Close on Escape or a click outside the shelf
  useEffect(() => {
    if (!open) return
    const onKey  = e => { if (e.key === 'Escape') setOpen(null) }
    const onDown = e => { if (!shelfRef.current?.contains(e.target)) setOpen(null) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    popRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [open])

  if (!BOOKSHELF.length) return null
  const types = Object.keys(TYPE_LABEL).filter(t => BOOKSHELF.some(b => b.type === t))

  const openFor = (item, el) => {
    if (open?.item === item) { setOpen(null); return }
    const shelf = shelfRef.current.getBoundingClientRect()
    const spine = el.getBoundingClientRect()
    const center = spine.left - shelf.left + spine.width / 2
    const left = Math.max(0, Math.min(center - POP_W / 2, shelf.width - POP_W))
    const bottom = shelf.bottom - spine.top + 12   // sit just above the spine
    setOpen({ item, left, bottom, arrow: center - left })
  }

  const it = open?.item

  return (
    <section className="bs" aria-label="What I'm studying">
      <div className="bs-shelf" ref={shelfRef} onMouseLeave={() => setHovered(null)}>
        <div className="bs-row">
          {BOOKSHELF.map(item => (
            <Spine key={item.title} item={item} open={it === item} onHover={setHovered} onOpen={openFor} />
          ))}
        </div>
        <div className="bs-plank" aria-hidden="true" />

        {it && (
          <div
            ref={popRef}
            className={`bs-pop is-${it.type}`}
            style={{ left: open.left, bottom: open.bottom, width: POP_W, '--arrow': `${open.arrow}px` }}
            role="dialog"
            aria-label={`What I learned: ${it.title}`}
            tabIndex={-1}
          >
            <div className="bs-pop-top">
              <span className="bs-pop-kind">{TYPE_LABEL[it.type]} · {STATUS_LABEL[it.status]}</span>
              <button type="button" className="bs-pop-x" onClick={() => setOpen(null)} aria-label="Close">×</button>
            </div>
            <h4 className="bs-pop-title">{it.title}</h4>
            <p className="bs-pop-by">{it.by}</p>
            {it.learned && <p className="bs-pop-body">{it.learned}</p>}
            {(it.post || it.url) && (
              <div className="bs-pop-links">
                {it.post && <Link to={`/blogs/${it.post}`}>Read the blog post ›</Link>}
                {it.url  && <a href={it.url} target="_blank" rel="noopener noreferrer">Open source ↗</a>}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bs-foot">
        <p className="bs-readout" aria-live="polite">
          {hovered
            ? <><strong>{hovered.title}</strong> · {hovered.by} · {STATUS_LABEL[hovered.status]}</>
            : <span className="bs-hint">Click a book to see what I learned</span>}
        </p>
        <ul className="bs-legend" aria-hidden="true">
          {types.map(t => <li key={t}><i className={`is-${t}`} />{TYPE_LABEL[t]}</li>)}
          <li><i className="is-outline" />in progress</li>
        </ul>
      </div>

      <Link to="/blogs" className="bs-blog-btn">Go to blog <span aria-hidden="true">›</span></Link>
    </section>
  )
}

export default Bookshelf
