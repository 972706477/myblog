'use client'

import {useEffect, useMemo, useRef, useState} from 'react'
import Link from 'next/link'
import {useSiteTheme} from '@/app/providers'
import s from './AppleShowcase.module.css'

// 10 家主流 AI 厂商官方矢量图标（均来自 @lobehub/icons-static-svg，本地托管在 public/icons/ai/）
const AI_VENDORS = [
  {id: 'openai', name: 'OpenAI', src: '/icons/ai/openai.svg', mono: true},
  {id: 'claude', name: 'Claude', src: '/icons/ai/claude.svg'},
  {id: 'gemini', name: 'Gemini', src: '/icons/ai/gemini.svg'},
  {id: 'deepseek', name: 'DeepSeek', src: '/icons/ai/deepseek.svg'},
  {id: 'cursor', name: 'Cursor', src: '/icons/ai/cursor.svg', mono: true},
  {id: 'qwen', name: 'Qwen 通义', src: '/icons/ai/qwen.svg'},
  {id: 'githubcopilot', name: 'GitHub Copilot', src: '/icons/ai/githubcopilot.svg', mono: true},
  {
    id: 'kimi',
    name: 'Kimi',
    // 官方 Kimi 图标含蓝色圆点 + 自适应明暗的 K 字（直接内联官方 path 保证明暗模式皆清晰）
    inline: (
      <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
        <path d="M21.846 0a1.923 1.923 0 110 3.846H20.15a.226.226 0 01-.227-.226V1.923C19.923.861 20.784 0 21.846 0z" fill="#1783FF" />
        <path d="M11.065 11.199l7.257-7.2c.137-.136.06-.41-.116-.41H14.3a.164.164 0 00-.117.051l-7.82 7.756c-.122.12-.302.013-.302-.179V3.82c0-.127-.083-.23-.185-.23H3.186c-.103 0-.186.103-.186.23V19.77c0 .128.083.23.186.23h2.69c.103 0 .186-.102.186-.23v-3.25c0-.069.025-.135.069-.178l2.424-2.406a.158.158 0 01.205-.023l6.484 4.772a7.677 7.677 0 003.453 1.283c.108.012.2-.095.2-.23v-3.06c0-.117-.07-.212-.164-.227a5.028 5.028 0 01-2.027-.807l-5.613-4.064c-.117-.078-.132-.279-.028-.381z" fill="currentColor" />
      </svg>
    ),
  },
  {id: 'grok', name: 'Grok', src: '/icons/ai/grok.svg', mono: true},
  {id: 'doubao', name: '豆包', src: '/icons/ai/doubao.svg'},
]

export default function AppleShowcase({projects = [], notes = [], author}) {
  const {resolvedMode} = useSiteTheme()
  const modeRef = useRef(resolvedMode)
  modeRef.current = resolvedMode

  const heroBandRef = useRef(null)
  const carouselSectionRef = useRef(null)
  const ribbonCanvasRef = useRef(null)
  const heroStageRef = useRef(null)
  const heroVisualRef = useRef(null)
  const heroGlowRef = useRef(null)
  const coverRef = useRef(null)

  const [projIdx, setProjIdx] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [activeTag, setActiveTag] = useState('全部')
  const [copiedPhone, setCopiedPhone] = useState(false)
  const touchStartXRef = useRef(null)
  const carouselPausedRef = useRef(false)
  const carouselElapsedRef = useRef(0)
  const carouselProgressRef = useRef(null)
  carouselPausedRef.current = isPaused

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText('13425755092')
      setCopiedPhone(true)
      window.setTimeout(() => setCopiedPhone(false), 2000)
    } catch {
      // Clipboard API 不可用时静默忽略
    }
  }

  const projectCount = projects.length
  const safeProjIdx = projectCount > 0 ? projIdx % projectCount : 0
  const hasMultipleProjects = projectCount > 1

  const goToProject = (index) => {
    if (!projectCount) return
    carouselElapsedRef.current = 0
    if (carouselProgressRef.current) {
      carouselProgressRef.current.style.transform = 'scaleX(0)'
    }
    setProjIdx(((index % projectCount) + projectCount) % projectCount)
  }

  const goPrevProject = () => goToProject(safeProjIdx - 1)
  const goNextProject = () => goToProject(safeProjIdx + 1)

  // 用 rAF 统一驱动计时条和切页：仅在轮播区进入视口时运行，不在首屏或视口外空转
  useEffect(() => {
    if (!hasMultipleProjects) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      if (carouselProgressRef.current) {
        carouselProgressRef.current.style.transform = 'scaleX(1)'
      }
      return
    }

    const DURATION = 5500
    let rafId = 0
    let lastTs = performance.now()
    let inView = false

    const tick = (now) => {
      rafId = 0
      if (!inView) return
      const dt = Math.min(now - lastTs, 64)
      lastTs = now

      if (!carouselPausedRef.current && !document.hidden) {
        carouselElapsedRef.current += dt
        if (carouselElapsedRef.current >= DURATION) {
          carouselElapsedRef.current = 0
          setProjIdx((prev) => (prev + 1) % projectCount)
        }
      }

      if (carouselProgressRef.current) {
        const ratio = Math.min(1, Math.max(0, carouselElapsedRef.current / DURATION))
        carouselProgressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`
      }

      rafId = requestAnimationFrame(tick)
    }

    const start = () => {
      if (inView && !rafId) {
        lastTs = performance.now()
        rafId = requestAnimationFrame(tick)
      }
    }

    const section = carouselSectionRef.current
    let io
    if (section && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting)
          if (inView) start()
          else if (rafId) {
            cancelAnimationFrame(rafId)
            rafId = 0
          }
        },
        {rootMargin: '120px 0px'}
      )
      io.observe(section)
    } else {
      inView = true
      start()
    }

    return () => {
      io?.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [hasMultipleProjects, projectCount])

  const handleCarouselTouchStart = (e) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null
  }

  const handleCarouselTouchEnd = (e) => {
    if (touchStartXRef.current === null || !hasMultipleProjects) return
    const endX = e.changedTouches[0]?.clientX
    if (typeof endX === 'number') {
      const delta = endX - touchStartXRef.current
      if (Math.abs(delta) > 42) {
        if (delta < 0) goNextProject()
        else goPrevProject()
      }
    }
    touchStartXRef.current = null
  }

  const sortedNotes = useMemo(
    () => [...notes].sort((a, b) => String(b.date).localeCompare(String(a.date))),
    [notes]
  )

  const projectBySlug = useMemo(
    () => new Map(projects.map((p) => [p.slug, p])),
    [projects]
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

  // 1. 轻量级流动丝绸光幕 Canvas（低分辨率渲染 + CSS GPU 模糊 + ~30fps + 滚出首屏自动暂停）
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
    let inView = true
    let lastDraw = 0
    const FRAME_INTERVAL = 1000 / 30
    const mouse = {x: 0, y: 0, tx: 0, ty: 0}

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      // 丝绸光幕本身由 CSS 硬件模糊，内部仅需极低分辨率即可丝滑呈现，极大降低老电脑开销
      const scale = Math.min(0.35, 420 / Math.max(1, rect.width))
      w = Math.max(160, Math.round(rect.width * scale))
      h = Math.max(96, Math.round(rect.height * scale))
      canvas.width = w
      canvas.height = h
    }

    const onMove = (e) => {
      if (!inView) return
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2
    }

    resize()
    window.addEventListener('resize', resize, {passive: true})
    window.addEventListener('pointermove', onMove, {passive: true})

    const ribbons = [
      {amp: 0.08, freq: 1.5, speed: 0.55, offset: 0.56, width: 0.19, dark: 'rgba(0, 113, 227, 0.24)', light: 'rgba(0, 113, 227, 0.14)'},
      {amp: 0.065, freq: 2.1, speed: 0.72, offset: 0.62, width: 0.13, dark: 'rgba(106, 196, 255, 0.22)', light: 'rgba(56, 189, 248, 0.16)'},
      {amp: 0.055, freq: 1.8, speed: 0.42, offset: 0.52, width: 0.11, dark: 'rgba(167, 139, 250, 0.18)', light: 'rgba(99, 102, 241, 0.12)'},
    ]

    const renderFrame = () => {
      if (w <= 0 || h <= 0) return
      mouse.x += (mouse.tx - mouse.x) * 0.06
      mouse.y += (mouse.ty - mouse.y) * 0.06
      ctx.clearRect(0, 0, w, h)

      const isDark = modeRef.current === 'dark'
      const step = Math.max(12, Math.round(w / 18))

      ribbons.forEach((rb, idx) => {
        ctx.beginPath()
        const baseY = h * rb.offset + mouse.y * h * (0.03 + idx * 0.012)
        const ampPx = h * rb.amp
        for (let x = -step; x <= w + step; x += step) {
          const nx = x / w
          const wave =
            Math.sin(nx * Math.PI * rb.freq + t * rb.speed + idx * 1.4 + mouse.x * 0.6) * ampPx +
            Math.cos(nx * Math.PI * 2.6 - t * rb.speed * 0.6) * (ampPx * 0.35)
          const y = baseY + wave
          if (x === -step) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = isDark ? rb.dark : rb.light
        ctx.lineWidth = Math.max(12, h * rb.width)
        ctx.lineCap = 'round'
        ctx.stroke()
      })
    }

    const loop = (now) => {
      rafId = 0
      if (!inView || document.hidden) return
      if (now - lastDraw >= FRAME_INTERVAL) {
        lastDraw = now
        t += 0.024
        renderFrame()
      }
      rafId = requestAnimationFrame(loop)
    }

    const start = () => {
      if (!reduced && inView && !document.hidden && !rafId) {
        rafId = requestAnimationFrame(loop)
      }
    }

    renderFrame()

    const hero = heroBandRef.current
    let io
    if (hero && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting)
          if (inView) start()
          else if (rafId) {
            cancelAnimationFrame(rafId)
            rafId = 0
          }
        },
        {rootMargin: '80px 0px'}
      )
      io.observe(hero)
    } else {
      start()
    }

    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      } else {
        start()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      io?.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  // 2. 滚动驱动：封面视差（仅封面在视口附近时计算）
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    let raf = 0

    const updateScroll = () => {
      raf = 0
      if (coverRef.current) {
        const rect = coverRef.current.getBoundingClientRect()
        if (rect.bottom < -60 || rect.top > window.innerHeight + 60) return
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
    if (!canvas || !stage) return
    let active = true
    let dispose

    // 空闲时再加载 3D 水晶 WebGL，避免首屏加载时与文字/排版抢占主线程
    const mount = () => {
      if (!active || !canvas.getContext('webgl2', {alpha: true, antialias: true})) return
      import('@/lib/crystal').then(({mountCrystal}) => {
        if (active) dispose = mountCrystal(canvas, stage)
      }).catch(() => { /* Keep the original artwork when WebGL is unavailable. */ })
    }

    let idleId = 0
    let timerId = 0
    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(mount, {timeout: 450})
    } else {
      timerId = window.setTimeout(mount, 160)
    }

    return () => {
      active = false
      if (idleId && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId)
      if (timerId) window.clearTimeout(timerId)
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
      {/* Band 1: Apple Keynote Hero + 轻量级流动丝绸光幕 */}
      <section ref={heroBandRef} className={s.heroBand}>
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
          </div>
        </div>
      </section>

      {/* Band 2: AI 厂商与工具光学轨道 */}
      <section className={s.stackStripBand} aria-label="常用 AI 厂商与工具">
        <div className={s.marqueeWrap}>
          <div className={s.marqueeRow}>
            {[...AI_VENDORS, ...AI_VENDORS, ...AI_VENDORS].map((vendor, idx) => (
              <span key={`${vendor.id}-${idx}`} className={s.marqueePill}>
                <span className={s.marqueeIcon} aria-hidden="true">
                  {vendor.inline ? (
                    vendor.inline
                  ) : (
                    <img
                      src={vendor.src}
                      alt=""
                      width={18}
                      height={18}
                      className={vendor.mono ? s.marqueeIconMono : s.marqueeIconImg}
                    />
                  )}
                </span>
                <span>{vendor.name}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Band 3: Featured Project Carousel (100% 真实数据库项目轮播) */}
      <section ref={carouselSectionRef} className={`${s.darkBand} ${s.reveal}`} aria-roledescription="carousel" aria-label="精选作品轮播">
        <div className={s.bandWrap}>
          <div className={s.sectionHeaderDark}>
            <div>
              <p className={s.kickerDark}>精选作品</p>
              <h2 className={s.sectionTitleDark}>为真实业务而生。</h2>
            </div>
            {hasMultipleProjects && (
              <div className={s.carouselHeaderControls}>
                <span className={s.carouselCounter} aria-live="polite">
                  {String(safeProjIdx + 1).padStart(2, '0')} / {String(projectCount).padStart(2, '0')}
                </span>
                <div className={s.carouselArrows}>
                  <button
                    type="button"
                    className={s.carouselArrowBtn}
                    onClick={goPrevProject}
                    aria-label="上一个作品"
                  >
                    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true">
                      <path d="M12.5 4.5L7 10l5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className={s.carouselArrowBtn}
                    onClick={goNextProject}
                    aria-label="下一个作品"
                  >
                    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true">
                      <path d="M7.5 4.5L13 10l-5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>

          {projectCount > 0 && (
            <div
              className={s.carouselRoot}
              onTouchStart={handleCarouselTouchStart}
              onTouchEnd={handleCarouselTouchEnd}
              onKeyDown={(e) => {
                if (!hasMultipleProjects) return
                if (e.key === 'ArrowLeft') goPrevProject()
                if (e.key === 'ArrowRight') goNextProject()
              }}
              tabIndex={hasMultipleProjects ? 0 : undefined}
            >
              <div className={s.carouselViewport}>
                <div
                  className={s.carouselTrack}
                  style={{transform: `translate3d(-${safeProjIdx * 100}%, 0, 0)`}}
                >
                  {projects.map((project, idx) => {
                    const isActive = idx === safeProjIdx
                    const projectHref = `/projects/${encodeURIComponent(project.slug)}`
                    return (
                      <div
                        key={project.slug || `${project.name}-${idx}`}
                        className={s.carouselSlide}
                        aria-hidden={!isActive}
                      >
                        <div
                          className={`${s.bentoHeroCard} ${!project.coverUrl ? s.bentoHeroCardNoCover : ''}`}
                          onPointerMove={handleBentoMove}
                        >
                          <span className={s.bentoSheen} aria-hidden="true" />
                          <div className={s.bentoHeroTop}>
                            <div className={s.bentoHeroText}>
                              <span className={s.bentoTag}>
                                {project.year || '2026'} · {project.status || '已上线'}
                              </span>
                              <h3>{project.name}</h3>
                              <p>{project.tagline}</p>
                              {(project.stack ?? []).length > 0 && (
                                <div className={s.stackPills}>
                                  {project.stack.map((tech) => (
                                    <span key={tech}>{tech}</span>
                                  ))}
                                </div>
                              )}
                              <div className={s.bentoActions}>
                                <Link
                                  href={projectHref}
                                  className={s.appleBlueBtnSm}
                                  tabIndex={isActive ? undefined : -1}
                                >
                                  深入了解
                                </Link>
                                <Link
                                  href="/projects"
                                  className={s.appleLinkDarkSm}
                                  tabIndex={isActive ? undefined : -1}
                                >
                                  查看全部作品 ›
                                </Link>
                              </div>
                            </div>
                          </div>

                          {project.coverUrl && (
                            <Link
                              href={projectHref}
                              className={s.bentoCoverLink}
                              tabIndex={isActive ? undefined : -1}
                            >
                              <img
                                ref={isActive ? coverRef : undefined}
                                src={project.coverUrl}
                                alt={project.name}
                                className={s.bentoCoverImg}
                              />
                            </Link>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {hasMultipleProjects && (
                <div className={s.carouselFooter}>
                  <div className={s.carouselDotsPill} role="tablist" aria-label="切换精选作品">
                    {projects.map((project, idx) => {
                      const isActive = idx === safeProjIdx
                      return (
                        <button
                          key={project.slug || `${project.name}-${idx}`}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`切换到第 ${idx + 1} 个作品：${project.name}`}
                          className={`${s.carouselDot} ${isActive ? s.carouselDotActive : ''}`}
                          onClick={() => goToProject(idx)}
                        >
                          {isActive && (
                            <span
                              ref={carouselProgressRef}
                              className={s.carouselDotProgress}
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      )
                    })}
                  </div>
                  <button
                    type="button"
                    className={s.carouselPlayBtn}
                    onClick={() => setIsPaused((prev) => !prev)}
                    aria-label={isPaused ? '恢复自动轮播' : '暂停自动轮播'}
                    title={isPaused ? '恢复自动轮播' : '暂停自动轮播'}
                  >
                    {isPaused ? (
                      <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
                        <path d="M4.5 2.75l8.5 5.25-8.5 5.25V2.75z" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
                        <rect x="3.5" y="2.75" width="3" height="10.5" rx="0.8" />
                        <rect x="9.5" y="2.75" width="3" height="10.5" rx="0.8" />
                      </svg>
                    )}
                  </button>
                </div>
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
            {visibleNotes.map((n, idx) => {
              const linkedProjects = (n.relatedProjectSlugs ?? [])
                .map((slug) => projectBySlug.get(slug))
                .filter(Boolean)
              return (
                <Link
                  key={n.slug}
                  href={`/notes/${encodeURIComponent(n.slug)}`}
                  className={s.noteCard}
                  style={{'--delay': `${idx * 65}ms`}}
                >
                  <div className={s.noteMetaTop}>
                    <time>{String(n.date ?? '').slice(0, 10)}</time>
                    <span>{n.readingTime} 分钟阅读</span>
                  </div>
                  {linkedProjects.length > 0 && (
                    <div className={s.noteProjectRow} aria-label="关联项目">
                      {linkedProjects.map((project) => (
                        <span key={project.slug} className={s.noteProjectBadge} title={`关联项目：${project.name}`}>
                          <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
                            <path
                              d="M2.25 4.75A1.5 1.5 0 013.75 3.25h2.6a1.5 1.5 0 011.06.44l.65.65c.28.28.66.44 1.06.44h3.13a1.5 1.5 0 011.5 1.5v5a1.5 1.5 0 01-1.5 1.5h-8.5a1.5 1.5 0 01-1.5-1.5v-6.5z"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <span className={s.noteProjectName}>{project.name}</span>
                        </span>
                      ))}
                    </div>
                  )}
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
              )
            })}
          </div>
        </div>
      </section>

      {/* Band 5: Minimal Apple Closing CTA + Direct Contact */}
      <section className={`${s.closingBand} ${s.reveal}`} id="contact">
        <div className={s.closingGlow} aria-hidden="true" />
        <div className={s.closingInner}>
          <h2>更多作品，持续更新中</h2>
          <p>{author?.name || 'FHH'} 的个人作品集与技术记录 · 欢迎进一步了解与交流</p>

          <div className={s.contactCard}>
            <div className={s.contactLeft}>
              <div className={s.contactIntro}>
                <span className={s.contactKicker}>直接联系</span>
                <h3>很高兴认识你</h3>
                <p>项目交流、技术合作或简单问候，都欢迎随时联系。</p>
              </div>

              <div className={s.contactPhoneRow}>
                <a className={s.contactPhoneLink} href="tel:13425755092" aria-label="拨打电话 13425755092">
                  <span className={s.contactPhoneIcon} aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </span>
                  <span className={s.contactPhoneMeta}>
                    <small>电话联系</small>
                    <strong>134 2575 5092</strong>
                  </span>
                </a>
                <button
                  type="button"
                  className={s.contactCopyBtn}
                  onClick={handleCopyPhone}
                >
                  {copiedPhone ? '已复制' : '复制号码'}
                </button>
              </div>

              <div className={s.contactLinks}>
                <Link href="/about" className={s.appleLinkDarkSm}>
                  了解更多关于我 <span aria-hidden="true">›</span>
                </Link>
                <Link href="/projects" className={s.appleLinkDarkSm}>
                  浏览全部作品 <span aria-hidden="true">›</span>
                </Link>
              </div>
            </div>

            <figure className={s.contactQr}>
              <div className={s.contactQrFrame}>
                <img
                  src="/images/wechat-qr.png"
                  alt="我的微信二维码，使用微信扫一扫添加好友"
                  width="156"
                  height="156"
                />
              </div>
              <figcaption>微信扫一扫 · 添加好友</figcaption>
            </figure>
          </div>
        </div>
      </section>
    </div>
  )
}
