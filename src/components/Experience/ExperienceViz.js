import { useMemo, useState } from 'react'
import { ROLES } from '../../data/experience'
import './ExperienceViz.scss'

// Three views of the same experience data:
//   tree    — node-link tree: me → track → role → key skills
//   treemap — squarified treemap: skill domains sized by months of use
//   heatmap — company × skill grid: months each skill was used at each role

const TODAY = '2026-12'

const DOMAINS = [
  { name: 'ML modeling',     color: '#C084FC', skills: ['Python', 'XGBoost', 'LightGBM', 'Pandas', 'Scikit-Learn', 'CNN'] },
  { name: 'LLMs and agents', color: '#E8A020', skills: ['LangChain', 'RAG', 'AWS Bedrock'] },
  { name: 'Computer vision', color: '#5DCAA5', skills: ['OpenCV', 'CUDA'] },
  { name: 'Cloud',           color: '#9FB4C7', skills: ['Lambda', 'DynamoDB', 'S3', 'Terraform'] },
  { name: 'UX research',     color: '#E58FB0', skills: ['Figma', 'User interviews', 'Journey mapping'] },
]

const SHORT = {
  'AI & Machine Learning Fellow':  'Cornell Tech × AmEx',
  'Agentic AI Engineering Intern': 'TCS',
  'AI & ML Research Intern':       'CNALab research',
  'UX Research Assistant':         'NJIT UX research',
}

// ── Date helpers ────────────────────────────────────────────────────
const toIdx   = ym => { const [y, m] = ym.split('-').map(Number); return y * 12 + (m - 1) }
const activeMonths = r => {
  const a = toIdx(r.start), b = Math.min(toIdx(r.end), toIdx(TODAY))
  return Math.max(b - a + 1, 0)
}
const domainOf = skill => DOMAINS.find(d => d.skills.includes(skill))

// ── Squarified treemap (Bruls et al.) ───────────────────────────────
function squarify(items, x, y, w, h) {
  const total = items.reduce((s, i) => s + i.value, 0)
  if (!total) return []
  const scale = (w * h) / total
  const rest  = [...items].sort((a, b) => b.value - a.value).map(i => ({ ...i, area: i.value * scale }))
  const rect  = { x, y, w, h }
  const out   = []
  let row     = []

  const worst = (r, len) => {
    const s = r.reduce((t, i) => t + i.area, 0)
    const max = Math.max(...r.map(i => i.area))
    const min = Math.min(...r.map(i => i.area))
    return Math.max((len * len * max) / (s * s), (s * s) / (len * len * min))
  }
  const place = r => {
    const s = r.reduce((t, i) => t + i.area, 0)
    if (rect.w >= rect.h) {
      const cw = s / rect.h
      let cy = rect.y
      r.forEach(i => { const ih = i.area / cw; out.push({ ...i, x: rect.x, y: cy, w: cw, h: ih }); cy += ih })
      rect.x += cw; rect.w -= cw
    } else {
      const rh = s / rect.w
      let cx = rect.x
      r.forEach(i => { const iw = i.area / rh; out.push({ ...i, x: cx, y: rect.y, w: iw, h: rh }); cx += iw })
      rect.y += rh; rect.h -= rh
    }
  }

  while (rest.length) {
    const len = Math.min(rect.w, rect.h)
    if (!row.length || worst([...row, rest[0]], len) <= worst(row, len)) row.push(rest.shift())
    else { place(row); row = [] }
  }
  if (row.length) place(row)
  return out
}

// ── View: node-link tree ────────────────────────────────────────────
const W = 860

function CareerTree({ onHover, hovered }) {
  const layout = useMemo(() => {
    const tracks = ['Industry', 'Research', 'Design'].map(t => ({
      name: t,
      roles: ROLES.filter(r => r.track === t).map(r => ({ ...r, leaves: r.skills })),
    }))
    const ROW = 24, TOP = 16
    const xs = [28, 210, 450, 720]
    let leafY = TOP
    const nodes = [], links = []

    tracks.forEach(t => {
      t.roles.forEach(r => {
        r.leafNodes = r.leaves.map(s => {
          const n = { kind: 'skill', name: s, x: xs[3], y: leafY, color: domainOf(s)?.color, role: r.title }
          leafY += ROW
          return n
        })
        leafY += 8
        r.y = (r.leafNodes[0].y + r.leafNodes[r.leafNodes.length - 1].y) / 2
      })
      t.y = (t.roles[0].y + t.roles[t.roles.length - 1].y) / 2
    })
    const rootY = (tracks[0].y + tracks[tracks.length - 1].y) / 2
    const root  = { kind: 'root', name: 'Dhyani', x: xs[0], y: rootY }
    nodes.push(root)

    tracks.forEach(t => {
      const tn = { kind: 'track', name: t.name, x: xs[1], y: t.y, roles: t.roles.map(r => r.title) }
      nodes.push(tn)
      links.push({ a: root, b: tn, roles: tn.roles })
      t.roles.forEach(r => {
        const rn = { kind: 'role', name: SHORT[r.title], x: xs[2], y: r.y, color: r.color, role: r.title, period: r.period }
        nodes.push(rn)
        links.push({ a: tn, b: rn, roles: [r.title] })
        r.leafNodes.forEach(l => { nodes.push(l); links.push({ a: rn, b: l, roles: [r.title] }) })
      })
    })
    return { nodes, links, height: leafY + 4 }
  }, [])

  const path = ({ a, b }) => {
    const mx = (a.x + b.x) / 2
    return `M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`
  }
  const lit = roles => !hovered || roles.includes(hovered)

  return (
    <svg viewBox={`0 0 ${W} ${layout.height}`} className="xv-svg" role="img"
         aria-label="Tree of experience: tracks, roles, and the key skills used in each">
      {layout.links.map((l, i) => (
        <path key={i} d={path(l)} className={`xv-link ${lit(l.roles) ? '' : 'is-dim'}`} />
      ))}
      {layout.nodes.map((n, i) => {
        const dim = n.role ? !lit([n.role]) : n.roles ? !lit(n.roles) : false
        const r   = n.kind === 'root' ? 6 : n.kind === 'skill' ? 3.5 : 5
        return (
          <g key={i} className={`xv-node is-${n.kind} ${dim ? 'is-dim' : ''}`}
             transform={`translate(${n.x},${n.y})`}
             onMouseEnter={() => n.role && onHover(n.role, n.kind === 'role' ? `${n.name} · ${n.period}` : `${n.name} · used at ${SHORT[n.role]}`)}
             onMouseLeave={() => onHover(null)}>
            <circle r={r} style={n.color ? { fill: n.color } : undefined} />
            <text x={n.kind === 'skill' ? 10 : 0} y={n.kind === 'skill' ? 4 : -11}
                  textAnchor={n.kind === 'skill' ? 'start' : 'middle'}>
              {n.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// ── View: treemap ───────────────────────────────────────────────────
function SkillTreemap({ onHover, hovered }) {
  const H = 300
  const tiles = useMemo(() => {
    const months = {}
    ROLES.forEach(r => r.allSkills.forEach(s => { months[s] = (months[s] || 0) + activeMonths(r) }))
    const groups = DOMAINS.map(d => ({
      ...d,
      value: d.skills.reduce((t, s) => t + (months[s] || 0), 0),
    })).filter(d => d.value)

    const PAD = 3, HEAD = 20
    return squarify(groups, 0, 0, W, H).flatMap(g => {
      const inner = squarify(
        g.skills.filter(s => months[s]).map(s => ({ name: s, value: months[s] })),
        g.x + PAD, g.y + HEAD, Math.max(g.w - PAD * 2, 1), Math.max(g.h - HEAD - PAD, 1)
      )
      return [{ ...g, kind: 'group' }, ...inner.map(t => ({ ...t, kind: 'skill', color: g.color, domain: g.name }))]
    })
  }, [])

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="xv-svg" role="img"
         aria-label="Treemap of skills, grouped by domain and sized by months of use">
      {tiles.map((t, i) => t.kind === 'group' ? (
        <g key={i}>
          <rect x={t.x + 0.5} y={t.y + 0.5} width={Math.max(t.w - 1, 0)} height={Math.max(t.h - 1, 0)}
                className="xv-tm-group" style={{ stroke: t.color }} />
          {t.w > 70 && <text x={t.x + 7} y={t.y + 14} className="xv-tm-head">{t.name}</text>}
        </g>
      ) : (
        <g key={i} className={`xv-tm-tile ${hovered && hovered !== t.name ? 'is-dim' : ''}`}
           onMouseEnter={() => onHover(t.name, `${t.name} · ${t.domain} · ${t.value} months of use`)}
           onMouseLeave={() => onHover(null)}>
          <rect x={t.x + 1} y={t.y + 1} width={Math.max(t.w - 2, 0)} height={Math.max(t.h - 2, 0)}
                style={{ fill: t.color }} />
          {t.name.length * 7 + 14 < t.w && t.h > 30 && (
            <>
              <text x={t.x + 8} y={t.y + 18} className="xv-tm-label">{t.name}</text>
              <text x={t.x + 8} y={t.y + 32} className="xv-tm-sub">{t.value} mo</text>
            </>
          )}
        </g>
      ))}
    </svg>
  )
}

// ── View: heatmap (company × skill) ─────────────────────────────────
function SkillHeatmap({ onHover, hovered }) {
  const { cols, rows, max } = useMemo(() => {
    const used = new Set(ROLES.flatMap(r => r.allSkills))
    const cols = DOMAINS.flatMap(d => d.skills.filter(s => used.has(s)).map(s => ({ skill: s, domain: d })))
    let max = 0
    const rows = ROLES.map(r => {
      const m = activeMonths(r)
      max = Math.max(max, m)
      return { role: r, months: m, cells: cols.map(c => (r.allSkills.includes(c.skill) ? m : 0)) }
    })
    return { cols, rows, max }
  }, [])

  const LEFT = 150, TOP = 96, GAP = 3, ch = 28
  const cw = (W - LEFT) / cols.length
  const H  = TOP + rows.length * (ch + GAP) + 26

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="xv-svg" role="img"
         aria-label="Heatmap of companies against skills, shaded by months each skill was used there">
      {cols.map((c, j) => (
        <text key={c.skill} className="xv-hm-axis"
              transform={`translate(${LEFT + j * cw + cw / 2 + 3},${TOP - 8}) rotate(-50)`}>
          {c.skill}
        </text>
      ))}
      {rows.map((row, i) => (
        <g key={row.role.title}>
          <text x={LEFT - 12} y={TOP + i * (ch + GAP) + ch / 2 + 4} textAnchor="end" className="xv-hm-row">
            {SHORT[row.role.title]}
          </text>
          {row.cells.map((v, j) => {
            const c   = cols[j]
            const key = `${row.role.title}|${c.skill}`
            return (
              <rect key={c.skill}
                    x={LEFT + j * cw + GAP / 2} y={TOP + i * (ch + GAP)}
                    width={Math.max(cw - GAP, 1)} height={ch} rx={2}
                    className={`xv-hm-cell ${hovered && hovered !== key ? 'is-dim' : ''}`}
                    style={v ? { fill: c.domain.color, fillOpacity: 0.3 + 0.7 * (v / max) } : undefined}
                    onMouseEnter={() => onHover(key, v
                      ? `${c.skill} at ${SHORT[row.role.title]} · ${v} months · ${c.domain.name}`
                      : `${c.skill} · not used at ${SHORT[row.role.title]}`)}
                    onMouseLeave={() => onHover(null)} />
            )
          })}
        </g>
      ))}
      {DOMAINS.map((d, k) => (
        <g key={d.name} transform={`translate(${LEFT + k * 140},${H - 8})`}>
          <rect width="10" height="10" y="-9" rx="2" style={{ fill: d.color }} />
          <text x="16" className="xv-hm-axis">{d.name}</text>
        </g>
      ))}
    </svg>
  )
}

// ── Panel ───────────────────────────────────────────────────────────
const VIEWS = [
  { id: 'tree',    label: 'Career tree',      hint: 'Tracks branch into roles, and roles into the skills they used. Hover a role to trace its branch.', C: CareerTree },
  { id: 'treemap', label: 'Skill treemap',    hint: 'Each tile is a skill, sized by months of use across roles and grouped by domain.',               C: SkillTreemap },
  { id: 'heatmap', label: 'Skill heatmap',    hint: 'Companies down, skills across. Stronger color means I used that skill there for longer.',          C: SkillHeatmap },
]

const ExperienceViz = () => {
  const [view, setView]       = useState('tree')
  const [hovered, setHovered] = useState(null)
  const [readout, setReadout] = useState(null)
  const current = VIEWS.find(v => v.id === view)
  const View = current.C

  const onHover = (key, text) => { setHovered(key); setReadout(text || null) }

  return (
    <div className="xv">
      <div className="xv-bar" role="tablist" aria-label="Experience views">
        {VIEWS.map(v => (
          <button key={v.id} type="button" role="tab" aria-selected={view === v.id}
                  className={`xv-tab ${view === v.id ? 'is-active' : ''}`}
                  onClick={() => { setView(v.id); onHover(null) }}>
            {v.label}
          </button>
        ))}
      </div>
      <p className="xv-hint">{current.hint}</p>
      <View onHover={onHover} hovered={hovered} />
      <p className="xv-readout" aria-live="polite">{readout || ' '}</p>
    </div>
  )
}

export default ExperienceViz
