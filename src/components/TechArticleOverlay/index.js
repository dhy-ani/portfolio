import { useEffect, useRef } from 'react'
import './index.scss'

const HEADLINES = [
  'Neural Networks', 'Transformer Architecture', 'Attention Is All You Need',
  'GPT-4', 'Large Language Models', 'Diffusion Models', 'Reinforcement Learning',
  'Edge Computing', 'Federated Learning', 'Computer Vision', 'Pose Estimation',
  'API Gateway', 'AWS Bedrock', 'Agentic AI', 'Multi-Agent Systems',
  'Raspberry Pi Cluster', 'FastAPI', 'React 19', 'PyTorch', 'Scikit-Learn',
  'Natural Language Processing', 'Embeddings', 'Vector Databases', 'RAG',
  'ML Pipeline', 'Data Wrangling', 'CNN', 'OpenCV', 'Human-Computer Interaction',
  'UX Research', 'Accessible Design', 'Cornell Tech', 'Break Through Tech',
  'Serverless Architecture', 'DynamoDB', 'Terraform', 'Kubernetes',
  '2025', 'AI Safety', 'Generative AI', 'Foundation Models', 'Fine-Tuning',
  'Prompt Engineering', 'Zero-Shot Learning', 'ResNet', 'BERT',
]

function seededRandom(seed) {
  let s = seed
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    return s / 0x7fffffff
  }
}

export default function TechArticleOverlay() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const render = () => {
      const W = canvas.offsetWidth
      const H = canvas.offsetHeight
      canvas.width = W
      canvas.height = H

      ctx.clearRect(0, 0, W, H)

      const rng = seededRandom(42)
      const count = Math.floor((W * H) / 28000)

      for (let i = 0; i < count; i++) {
        const x     = rng() * W
        const y     = rng() * H
        const angle = (rng() - 0.5) * 0.7   // ±20°
        const text  = HEADLINES[Math.floor(rng() * HEADLINES.length)]
        const size  = 9 + rng() * 7
        const alpha = 0.04 + rng() * 0.06

        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(angle)
        ctx.font = `${Math.random() > 0.4 ? 400 : 700} ${size}px 'Courier New', monospace`
        ctx.fillStyle = `rgba(200,169,110,${alpha})`
        ctx.fillText(text, 0, 0)
        ctx.restore()
      }
    }

    render()
    const ro = new ResizeObserver(render)
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [])

  return <canvas ref={canvasRef} className="tech-article-overlay" aria-hidden="true" />
}
