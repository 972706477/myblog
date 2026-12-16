'use client'

import {useEffect, useMemo, useRef, useState} from 'react'
import Link from 'next/link'
import {useSiteTheme} from '@/app/providers'
import s from './AppleShowcase.module.css'

const AI_VENDORS = [
  {
    id: 'openai',
    name: 'OpenAI',
    color: 'currentColor',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.8a4.2 4.2 0 0 1 3.7 2.2 4.2 4.2 0 0 1 4.6 5.9 4.2 4.2 0 0 1-1.9 5.5 4.2 4.2 0 0 1-6.4 4.8 4.2 4.2 0 0 1-5.6-1.9 4.2 4.2 0 0 1-2.7-6.2A4.2 4.2 0 0 1 5.6 7.6 4.2 4.2 0 0 1 12 2.8Z" />
        <path d="M12 7.2v9.6M7.8 9.6l8.4 4.8M16.2 9.6l-8.4 4.8" />
      </svg>
    ),
  },
  {
    id: 'claude',
    name: 'Claude',
    color: '#D97757',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
        <path d="M12 2.5v19M2.5 12h19M5.2 5.2l13.6 13.6M18.8 5.2 5.2 18.8M8.3 3.4l7.4 17.2M15.7 3.4 8.3 20.6M3.4 8.3l17.2 7.4M20.6 8.3 3.4 15.7" />
      </svg>
    ),
  },
  {
    id: 'gemini',
    name: 'Gemini',
    color: '#60A5FA',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
        <defs>
          <linearGradient id="ai-gemini-g" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="52%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#E879F9" />
          </linearGradient>
        </defs>
        <path
          d="M12 2C12.8 7.5 16.5 11.2 22 12C16.5 12.8 12.8 16.5 12 22C11.2 16.5 7.5 12.8 2 12C7.5 11.2 11.2 7.5 12 2Z"
          fill="url(#ai-gemini-g)"
        />
      </svg>
    ),
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    color: '#4D6BFE',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M19.8 7.2c-1.5.5-2.6 1.5-3.2 2.8-.9-1.9-2.8-3.3-5.2-3.5-3.6-.3-6.8 2.2-7.3 5.7-.5 3.6 2 6.9 5.6 7.4 3.4.5 6.6-1.4 7.7-4.5.9-.5 2-1.4 2.7-2.7.5-1 .6-2.4-.3-5.2Zm-8.8 7.4a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Z" />
      </svg>
    ),
  },
  {
    id: 'cursor',
    name: 'Cursor',
    color: 'currentColor',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
        <path d="M12 2.5 20.5 7.4v9.2L12 21.5 3.5 16.6V7.4L12 2.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12 2.5 20.5 7.4 12 12.3 3.5 7.4 12 2.5Z" fill="currentColor" fillOpacity="0.22" />
        <path d="M12 12.3v9.2M12 12.3l8.5-4.9" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'qwen',
    name: 'Qwen 通义',
    color: '#7C6BFF',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round">
        <polygon points="12,2.5 19.8,7 19.8,17 12,21.5 4.2,17 4.2,7" />
        <path d="M12 7.2 16.2 9.6v4.8L12 16.8l-4.2-2.4V9.6L12 7.2Z" fill="currentColor" fillOpacity="0.26" />
        <path d="M15.2 15.2 19.5 19.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'copilot',
    name: 'GitHub Copilot',
    color: '#79C0FF',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.5 11.5C4.5 7.6 7.6 5 12 5s7.5 2.6 7.5 6.5v4.2c0 1.4-1.1 2.3-2.5 2.3h-2.4c-1 0-1.9-.6-2.2-1.5h-.8c-.3.9-1.2 1.5-2.2 1.5H7c-1.4 0-2.5-.9-2.5-2.3v-4.2Z" />
        <path d="M8.5 12.2v1.6M15.5 12.2v1.6" strokeWidth="2.2" />
      </svg>
    ),
  },
  {
    id: 'kimi',
    name: 'Kimi',
    color: '#38BDF8',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6.5 4.8v14.4M16.8 5.2 8.2 12l9 7.2" />
        <circle cx="18.5" cy="5.5" r="1.6" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    id: 'grok',
    name: 'Grok',
    color: 'currentColor',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M18.6 7.8A7.5 7.5 0 1 0 19.5 12h-5.8" />
        <path d="M4.5 19.5 19.8 4.2" />
      </svg>
    ),
  },
  {
    id: 'doubao',
    name: '豆包',
    color: '#3B82F6',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
        <defs>
          <linearGradient id="ai-doubao-g" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        <circle cx="12" cy="12" r="8.5" fill="url(#ai-doubao-g)" fillOpacity="0.22" stroke="url(#ai-doubao-g)" strokeWidth="1.8" />
        <circle cx="9.3" cy="11.2" r="1.3" fill="url(#ai-doubao-g)" />
        <circle cx="14.7" cy="11.2" r="1.3" fill="url(#ai-doubao-g)" />
        <path d="M9.4 14.8c.7.9 1.6 1.3 2.6 1.3s1.9-.4 2.6-1.3" stroke="url(#ai-doubao-g)" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
]

export default function AppleShowcase({projects = [], notes = [], author}) {
  const {resolvedMode} = useSiteTheme()
  const modeRef = useRef(resolvedMode)
  modeRef.current = resolvedMode

  const progressRef = useRef(null)
  const ribbonCanvasRef = useRef(null)
  const heroStageRef = useRef(null)
  const heroVisualRef = useRef(null)
  const heroGlowRef = useRef(null)
  const coverRef = useRef(null)

  const [projIdx, setProjIdx] = useState(0)
  const [activeTag, setActiveTag] = useState('全部')

  const featured = projects[projIdx] ?? projects[0] ?? null

  const sortedNotes = useMemo(
    () => [...notes].sort((a, b) => String(b.date).localeCompare(String(a.date))),
    [notes]
  )

  // 从真实数据库笔记中动态提取高频标签
  const allTags = useMemo(() => {
    const counts = new Map()
    sortedNotes.forEach((n) => {
      ;(n.tags ?? []).forEach((tag) => {
        counts.set(tag, (counts.get(tag) ?? 0) + 1)
      })
    })
    const top = [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([tag]) => tag)
    return ['全部', ...top]
  }, [sortedNotes])

  const visibleNotes = useMemo(() => {
    const filtered =
      activeTag === '全部'
        ? sortedNotes
        : sortedNotes.filter((n) => (n.tags ?? []).includes(activeTag))
    return filtered.slice(0, 6)
  }, [sortedNotes, activeTag])

  // 1. 60fps Apple Keynote 流动丝绸光幕 Canvas（随明暗模式与鼠标柔和流动）
  useEffect(() => {
    const canvas = ribbonCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let rafId = 0
    let t = 0
    const mouse = {x: 0, y: 0, tx: 0, ty: 0}

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const onMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, {passive: true})

    const ribbons = [
      {amp: 46, freq: 1.5, speed: 0.55, offset: 0.56, width: 110, dark: 'rgba(0, 113, 227, 0.22)', light: 'rgba(0, 113, 227, 0.12)'},
      {amp: 36, freq: 2.1, speed: 0.72, offset: 0.62, width: 76, dark: 'rgba(106, 196, 255, 0.2)', light: 'rgba(56, 189, 248, 0.14)'},
      {amp: 30, freq: 1.8, speed: 0.42, offset: 0.52, width: 64, dark: 'rgba(167, 139, 250, 0.16)', light: 'rgba(99, 102, 241, 0.1)'},
    ]

    const draw = () => {
      if (w > 0 && h > 0) {
        mouse.x += (mouse.tx - mouse.x) * 0.05
        mouse.y += (mouse.ty - mouse.y) * 0.05
        ctx.clearRect(0, 0, w, h)

        const isDark = modeRef.current === 'dark'
        ctx.save()
        ctx.filter = 'blur(26px)'

        ribbons.forEach((rb, idx) => {
          ctx.beginPath()
          const baseY = h * rb.offset + mouse.y * (18 + idx * 8)
          for (let x = -40; x <= w + 40; x += 28) {
            const nx = x / w
            const wave =
              Math.sin(nx * Math.PI * rb.freq + t * rb.speed + idx * 1.4 + mouse.x * 0.6) * rb.amp +
              Math.cos(nx * Math.PI * 2.6 - t * rb.speed * 0.6) * (rb.amp * 0.35)
            const y = baseY + wave
            if (x === -40) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.strokeStyle = isDark ? rb.dark : rb.light
          ctx.lineWidth = rb.width
          ctx.lineCap = 'round'
          ctx.stroke()
        })

        ctx.restore()
      }

      if (!reduced) {
        t += 0.014
        rafId = requestAnimationFrame(draw)
      }
    }

    draw()
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  // 2. 滚动驱动：顶部进度细线 + Hero 晶体缩放 + 封面视差
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    let raf = 0

    const updateScroll = () => {
      raf = 0
      const doc = document.documentElement
      const maxScroll = Math.max(1, doc.scrollHeight - doc.clientHeight)
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll))

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`
      }

      if (coverRef.current) {
        const rect = coverRef.current.getBoundingClientRect()
        const center = rect.top + rect.height * 0.5 - window.innerHeight * 0.5
        const shift = Math.max(-22, Math.min(22, center * -0.045))
        coverRef.current.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.06)`
      }
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateScroll)
    }

    updateScroll()
    window.addEventListener('scroll', onScroll, {passive: true})
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
    }
  }, [projIdx])

  const crystalRef = useRef(null)
  useEffect(() => {
    const canvas = crystalRef.current
    const stage = heroStageRef.current
    if (!canvas || !stage || !canvas.getContext('webgl2', {alpha: true, antialias: true})) return
    let active = true
    let dispose
    import('@/lib/crystal').then(({mountCrystal}) => {
      if (active) dispose = mountCrystal(canvas, stage)
    }).catch(() => { /* Keep the original artwork when WebGL is unavailable. */ })
    return () => {
      active = false
      dispose?.()
    }
  }, [])

  const handleBentoMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--bx', `${(e.clientX - rect.left).toFixed(1)}px`)
    e.currentTarget.style.setProperty('--by', `${(e.clientY - rect.top).toFixed(1)}px`)
  }

  useEffect(() => {
    const nodes = document.querySelectorAll(`.${s.reveal}`)
    if (!nodes.length) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach((n) => n.classList.add(s.revealed))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(s.revealed)
            io.unobserve(entry.target)
          }
        })
      },
      {threshold: 0.1}
    )
    nodes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])

  return (
    <div className={s.page} data-apple-mode={resolvedMode}>
      {/* Apple 48px 导航下方极细滚动进度光条 */}
      <div className={s.progressTrack} aria-hidden="true">
        <span ref={progressRef} className={s.progressFill} />
      </div>

      {/* Band 1: Apple Keynote Hero + 60fps 流动丝绸光幕 */}
      <section className={s.heroBand}>
        <canvas ref={ribbonCanvasRef} className={s.ribbonCanvas} aria-hidden="true" />

        <div className={s.heroInner}>
          <p className={`${s.heroEyebrow} ${s.introStep1}`}>
            颢华科技
          </p>
          <h1
            className={`${s.heroTitle} ${s.introStep2}`}
            aria-label="认真 vibe coding，把想法做成作品"
          >
            认真
            <span className={s.strikeCodeWrap}>
              <span className={s.strikeCodeText} aria-hidden="true">写代码</span>
              <span className={s.strikeLaser} aria-hidden="true" />
              <span className={s.vibeBadge} aria-hidden="true">
                <span className={s.vibeBadgeSheen} />
                <span className={s.vibeSpark}>✦</span>
                <span className={s.vibeText}>vibe coding</span>
              </span>
            </span>
            <br />
            把想法做成作品
          </h1>
          <p className={`${s.heroSubtitle} ${s.introStep3}`}>
            全栈开发 · 这里记录做过的真实项目、踩过的坑，以及日常整理的技术笔记
          </p>
          <div className={`${s.heroCtaRow} ${s.introStep4}`}>
            <Link href="/projects" className={s.appleBlueBtn}>
              探索作品
            </Link>
            <Link href="/notes" className={s.appleOutlineBtn}>
              技术笔记
            </Link>
          </div>

          <div
            ref={heroStageRef}
            className={`${s.heroStage} ${s.introStep5}`}
          >
            <div ref={heroGlowRef} className={s.stageGlow} aria-hidden="true" />
            <div ref={heroVisualRef} className={s.stageVisual}>
              <div className={s.crystalStack} role="img" aria-label="颢华科技水晶 H">
                <canvas ref={crystalRef} className={s.crystalModel} aria-hidden="true" />
              </div>
            </div>
            <div className={s.stageShadow} aria-hidden="true" />
            <div className={s.stageFloor} aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* Band 2: AI 厂商与工具光学轨道 */}
      <section className={s.stackStripBand} aria-label="常用 AI 厂商与工具">
        <div className={s.marqueeWrap}>
          <div className={s.marqueeRow}>
            {[...AI_VENDORS, ...AI_VENDORS, ...AI_VENDORS].map((vendor, idx) => (
              <span key={`${vendor.id}-${idx}`} className={s.marqueePill}>
                <span
                  className={s.marqueeIcon}
                  style={{color: vendor.color}}
                  aria-hidden="true"
                >
                  {vendor.icon}
                </span>
                <span>{vendor.name}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Band 3: Featured Project Bento (100% 真实数据库项目) */}
      <section className={`${s.darkBand} ${s.reveal}`}>
        <div className={s.bandWrap}>
          <div className={s.sectionHeaderDark}>
            <div>
              <p className={s.kickerDark}>精选作品</p>
              <h2 className={s.sectionTitleDark}>为真实业务而生。</h2>
            </div>
            {projects.length > 1 && (
              <div className={s.darkSeg}>
                {projects.slice(0, 4).map((p, idx) => (
                  <button
                    key={p.slug}
                    type="button"
                    className={`${s.darkSegBtn} ${idx === projIdx ? s.darkSegActive : ''}`}
                    onClick={() => setProjIdx(idx)}
                  >
                    {p.name.slice(0, 8)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {featured && (
            <div className={s.bentoHeroCard} onPointerMove={handleBentoMove}>
              <span className={s.bentoSheen} aria-hidden="true" />
              <div className={s.bentoHeroTop}>
                <div className={s.bentoHeroText}>
                  <span className={s.bentoTag}>
                    {featured.year || '2026'} · {featured.status || '已上线'}
                  </span>
                  <h3>{featured.name}</h3>
                  <p>{featured.tagline}</p>
                  {(featured.stack ?? []).length > 0 && (
                    <div className={s.stackPills}>
                      {featured.stack.map((tech) => (
                        <span key={tech}>{tech}</span>
                      ))}
                    </div>
                  )}
                  <div className={s.bentoActions}>
                    <Link href={`/projects/${featured.slug}`} className={s.appleBlueBtnSm}>
                      深入了解
                    </Link>
                    <Link href="/projects" className={s.appleLinkDarkSm}>
                      查看全部作品 ›
                    </Link>
                  </div>
                </div>
              </div>

              {featured.coverUrl && (
                <Link href={`/projects/${featured.slug}`} className={s.bentoCoverLink}>
                  <img
                    ref={coverRef}
                    src={featured.coverUrl}
                    alt={featured.name}
                    className={s.bentoCoverImg}
                  />
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Band 4: Classic Apple Light Gray (#f5f5f7) Real-Data Notes + Dynamic Tag Filter */}
      <section className={`${s.lightBand} ${s.reveal}`}>
        <div className={s.bandWrap}>
          <div className={s.sectionHeaderLight}>
            <div>
              <p className={s.kickerLight}>技术复盘</p>
              <h2 className={s.sectionTitleLight}>每一次踩坑，都沉淀为方法论。</h2>
            </div>
            <Link href="/notes" className={s.appleLinkLight}>
              查看全部 {notes.length} 篇笔记 <span aria-hidden="true">›</span>
            </Link>
          </div>

          {allTags.length > 1 && (
            <div className={s.tagFilterRow} role="tablist" aria-label="按真实技术标签筛选笔记">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  role="tab"
                  aria-selected={activeTag === tag}
                  className={`${s.tagPill} ${activeTag === tag ? s.tagPillActive : ''}`}
                  onClick={() => setActiveTag(tag)}
                >
                  {tag === '全部' ? '全部笔记' : `#${tag}`}
                </button>
              ))}
            </div>
          )}

          <div className={s.notesGrid}>
            {visibleNotes.map((n, idx) => (
              <Link
                key={n.slug}
                href={`/notes/${n.slug}`}
                className={s.noteCard}
                style={{'--delay': `${idx * 65}ms`}}
              >
                <div className={s.noteMetaTop}>
                  <time>{String(n.date ?? '').slice(0, 10)}</time>
                  <span>{n.readingTime} 分钟阅读</span>
                </div>
                <h3>{n.title}</h3>
                <p>{n.excerpt}</p>
                <div className={s.noteCardFoot}>
                  <div className={s.noteTags}>
                    {(n.tags ?? []).slice(0, 3).map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <span className={s.readMore}>阅读全文 ›</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Band 5: Minimal Apple Closing CTA */}
      <section className={`${s.closingBand} ${s.reveal}`}>
        <div className={s.closingGlow} aria-hidden="true" />
        <div className={s.closingInner}>
          <h2>更多作品，持续更新中</h2>
          <p>{author?.name || 'FHH'} 的个人作品集与技术记录 · 欢迎进一步了解与交流</p>
          <div className={s.heroCtaRow}>
            <Link href="/about" className={s.appleBlueBtn}>
              关于我与联系方式
            </Link>
            <Link href="/projects" className={s.appleLinkDark}>
              浏览全部作品 <span aria-hidden="true">›</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
