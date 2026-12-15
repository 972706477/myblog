'use client'

import {useEffect, useMemo, useRef, useState} from 'react'
import Link from 'next/link'
import s from './CyberShowcase.module.css'

const STREAM_LOGS = [
  '[OK] MOUNTED MYSQL://HAOHUA_CORE (LATENCY 12ms)',
  '[OK] STREAMING PIPELINE: ASYNC_SHARD_EXPORT READY',
  '[AI] AGENT ROUTER ONLINE // MULTI-LLM FALLBACK ACTIVE',
  '[NET] NGINX ZERO-DOWNTIME UPSTREAM HEALTHY',
  '[SEC] BATTERY PASSPORT SIGNATURE VERIFIED',
  '[SYS] RENDER ENGINE LOCKED AT 60FPS',
]

export default function CyberShowcase({projects = [], notes = [], author}) {
  const rainRef = useRef(null)
  const [overclock, setOverclock] = useState(false)
  const [logCount, setLogCount] = useState(3)

  const latestNotes = useMemo(
    () => [...notes].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6),
    [notes]
  )

  useEffect(() => {
    const id = window.setInterval(() => {
      setLogCount((c) => (c >= STREAM_LOGS.length ? 2 : c + 1))
    }, 1800)
    return () => window.clearInterval(id)
  }, [])

  // 60fps Canvas 霓虹数字雨（电光青 + 赛博洋红）
  useEffect(() => {
    const canvas = rainRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const chars = '01ABCDEF$#@%<>/*+ｦｱｳｴｵｶｷｸｹｺｻｼｽｾｿ'
    const fontSize = 15
    let w = 0
    let h = 0
    let drops = []
    let rafId = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const cols = Math.ceil(w / fontSize)
      drops = Array.from({length: cols}, (_, i) => ((i * 19) % 40) - 20)
    }

    resize()
    window.addEventListener('resize', resize)

    let frame = 0
    const draw = () => {
      frame += 1
      if (frame % (overclock ? 1 : 2) === 0) {
        ctx.fillStyle = 'rgba(6, 5, 16, 0.14)'
        ctx.fillRect(0, 0, w, h)
        ctx.font = `${fontSize}px ui-monospace, Consolas, monospace`

        for (let i = 0; i < drops.length; i++) {
          const ch = chars[Math.floor(Math.random() * chars.length)]
          const x = i * fontSize
          const y = drops[i] * fontSize
          ctx.fillStyle = i % 7 === 0 ? 'rgba(255, 42, 133, 0.72)' : 'rgba(0, 240, 255, 0.58)'
          ctx.fillText(ch, x, y)
          if (y > h && Math.random() > 0.975) drops[i] = 0
          drops[i] += overclock ? 1.35 : 0.75
        }
      }
      if (!reduced) rafId = requestAnimationFrame(draw)
    }

    draw()
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [overclock])

  return (
    <div className={`${s.page} ${overclock ? s.overclock : ''}`}>
      {/* 全屏霓虹数字雨 Hero */}
      <section className={s.hero}>
        <canvas ref={rainRef} className={s.rainCanvas} aria-hidden="true" />
        <div className={s.crtOverlay} aria-hidden="true" />

        <div className={s.heroGrid}>
          <div className={s.heroMain}>
            <div className={s.badgeLine}>
              <span className={s.neonPill}>CYBERDECK // NEURAL LINK</span>
              <button
                type="button"
                className={s.overclockBtn}
                onClick={() => setOverclock((v) => !v)}
              >
                {overclock ? '⚡ OVERCLOCK: ON' : '⚡ OVERCLOCK: OFF'}
              </button>
            </div>

            <h1 className={s.glitchTitle} data-text="HAOHUA // NEON GRID">
              HAOHUA // NEON GRID
            </h1>

            <p className={s.heroLead}>
              {author?.name || 'FHH'} · 全栈工程与 AI 架构实验室。在霓虹与数据洪流背后，专注高并发、稳定性与极致前端交互。
            </p>

            <div className={s.ctaRow}>
              <Link href="/projects" className={s.neonBtnCyan}>
                <span>JACK INTO PROJECTS</span>
                <span>→</span>
              </Link>
              <Link href="/notes" className={s.neonBtnPink}>
                <span>DECRYPT NOTES ({notes.length})</span>
              </Link>
            </div>
          </div>

          {/* 右侧实时黑客系统日志流 */}
          <div className={s.consoleCard}>
            <div className={s.consoleHead}>
              <span>NETRUNNER_LOG // LIVE</span>
              <span className={s.pinkTag}>PORT 443</span>
            </div>
            <div className={s.consoleBody}>
              {STREAM_LOGS.slice(0, logCount).map((line, idx) => (
                <div key={idx} className={s.consoleLine}>
                  <span className={s.lineIdx}>0{idx + 1}</span>
                  <span>{line}</span>
                </div>
              ))}
              <div className={s.cursorLine}>
                <span>&gt;_ AWAITING INPUT</span>
                <span className={s.blinkBlock} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 全宽霓虹项目与档案矩阵 */}
      <section className={s.deckGrid}>
        <div className={s.deckSection}>
          <div className={s.deckHead}>
            <h2><span>01 //</span> HOLODECK PROJECTS</h2>
            <Link href="/projects" className={s.deckMore}>ALL_NODES →</Link>
          </div>

          <div className={s.projGrid}>
            {projects.map((p, idx) => (
              <Link key={p.slug} href={`/projects/${p.slug}`} className={s.cyberCard}>
                {p.coverUrl && (
                  <div className={s.cyberCover}>
                    <img src={p.coverUrl} alt={p.name} />
                    <span className={s.cyberIdx}>NODE_0{idx + 1}</span>
                  </div>
                )}
                <div className={s.cyberBody}>
                  <h3>{p.name}</h3>
                  <p>{p.tagline}</p>
                  <div className={s.cyberTags}>
                    {(p.stack ?? []).slice(0, 4).map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className={s.deckSection}>
          <div className={s.deckHead}>
            <h2><span>02 //</span> ENCRYPTED ARCHIVES</h2>
            <Link href="/notes" className={s.deckMore}>FULL_DUMP →</Link>
          </div>

          <div className={s.archiveGrid}>
            {latestNotes.map((n, idx) => (
              <Link key={n.slug} href={`/notes/${n.slug}`} className={s.archiveCard}>
                <div className={s.archiveTop}>
                  <span className={s.archiveId}>DAT_0{idx + 1}</span>
                  <time>{String(n.date ?? '').slice(0, 10)}</time>
                </div>
                <h3>{n.title}</h3>
                <p>{n.excerpt}</p>
                <div className={s.cyberTags}>
                  {(n.tags ?? []).slice(0, 3).map((tag) => (
                    <span key={tag}>#{tag}</span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
