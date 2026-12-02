import { useEffect, useRef } from 'react'
import './index.scss'

const NetworkBackground = () => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')
    let animId

    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()

    const CONNECT_DIST = 140
    const PULSE_SPEED  = 0.018

    const makeMotes = () => Array.from({ length: 70 }, (_, idx) => ({
      x:          Math.random() * canvas.width,
      y:          Math.random() * canvas.height,
      r:          Math.random() ** 2.2 * 1.8 + 0.5,
      baseA:      0.10 + Math.random() * 0.28,
      speed:      0.003 + Math.random() * 0.009,
      phase:      Math.random() * Math.PI * 2,
      driftX:     (Math.random() - 0.5) * 0.14,
      driftY:     -0.03 - Math.random() * 0.10,
      wobble:     (Math.random() - 0.5) * 0.007,
      accent:     idx % 7 === 0,
      pulsePhase: Math.random() * Math.PI * 2,
    }))

    let motes = makeMotes()

    const onResize = () => { resize(); motes = makeMotes() }
    window.addEventListener('resize', onResize)

    let frame = 0

    // Palette differs by mode:
    //   dark  — warm gold (#D4A53C) + pink (#F4A0B5) pulse
    //   light — aubergine (#6B2FA0) + marigold (#E8A020) pulse, higher alpha
    const palette = () => {
      const light = document.body.classList.contains('light-mode')
      return light
        ? { primary: [107, 47, 160], accent: [232, 160, 32], lineAlphaMul: 0.30, nodeAlphaMul: 1.8 }
        : { primary: [210, 165,  60], accent: [244, 160, 181], lineAlphaMul: 0.12, nodeAlphaMul: 1.0 }
    }

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      frame++

      const { primary, accent, lineAlphaMul, nodeAlphaMul } = palette()
      const [pr, pg, pb] = primary
      const [ar, ag, ab] = accent

      // ── 1. Edges + traveling pulse ──────────────────────────────
      for (let i = 0; i < motes.length; i++) {
        const a = motes[i]
        for (let j = i + 1; j < motes.length; j++) {
          const b    = motes[j]
          const dx   = b.x - a.x
          const dy   = b.y - a.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist > CONNECT_DIST) continue

          const edgeFade  = 1 - dist / CONNECT_DIST
          const lineAlpha = edgeFade * lineAlphaMul

          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.strokeStyle = `rgba(${pr},${pg},${pb},${lineAlpha})`
          ctx.lineWidth   = 0.8
          ctx.stroke()

          const t = ((a.pulsePhase + frame * PULSE_SPEED) % (Math.PI * 2)) / (Math.PI * 2)
          if (t < 0.5) {
            const px     = a.x + dx * (t * 2)
            const py     = a.y + dy * (t * 2)
            const pulseA = edgeFade * 0.55 * Math.sin(t * Math.PI)
            ctx.beginPath()
            ctx.arc(px, py, 1.8, 0, Math.PI * 2)
            ctx.fillStyle = `rgba(${ar},${ag},${ab},${pulseA})`
            ctx.fill()
          }
        }
      }

      // ── 2. Nodes ────────────────────────────────────────────────
      motes.forEach(m => {
        m.phase      += m.speed
        m.pulsePhase += PULSE_SPEED * 0.6
        m.x += m.driftX + Math.sin(m.phase * 0.7) * m.wobble * 30
        m.y += m.driftY
        if (m.y < -4)                m.y = canvas.height + 4
        if (m.x < -4)                m.x = canvas.width  + 4
        if (m.x > canvas.width  + 4) m.x = -4

        const alpha   = m.baseA * nodeAlphaMul * (0.5 + 0.5 * Math.sin(m.phase))
        const [r, g, b] = m.accent ? [ar, ag, ab] : [pr, pg, pb]

        if (m.r > 1.1) {
          const grd = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 6)
          grd.addColorStop(0,   `rgba(${r},${g},${b},${alpha * 0.5})`)
          grd.addColorStop(0.4, `rgba(${r},${g},${b},${alpha * 0.12})`)
          grd.addColorStop(1,   `rgba(${r},${g},${b},0)`)
          ctx.beginPath()
          ctx.arc(m.x, m.y, m.r * 6, 0, Math.PI * 2)
          ctx.fillStyle = grd
          ctx.fill()
        }

        ctx.beginPath()
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`
        ctx.fill()
      })

      animId = requestAnimationFrame(tick)
    }

    animId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return <canvas ref={canvasRef} className="network-bg" />
}

export default NetworkBackground
