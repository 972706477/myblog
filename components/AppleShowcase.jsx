'use client'

import {useEffect, useMemo, useRef, useState} from 'react'
import Link from 'next/link'
import {useSiteTheme} from '@/app/providers'
import s from './AppleShowcase.module.css'

export default function AppleShowcase({projects = [], notes = [], author}) {
  const {mode} = useSiteTheme()
  const progressRef = useRef(null)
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

  // 从真实数据库笔记中动态提取高频标签（绝不捏造）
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

  // 1. 滚动驱动：顶部进度细线 + Hero 晶体缩放光晕 + 封面微视差
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0

    const updateScroll = () => {
      raf = 0
      const doc = document.documentElement
      const maxScroll = Math.max(1, doc.scrollHeight - doc.clientHeight)
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll))

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`
      }

      const heroProgress = Math.min(1, window.scrollY / 560)
      if (heroVisualRef.current) {
        const scale = 1 + heroProgress * 0.18
        const ty = heroProgress * 26
        heroVisualRef.current.style.setProperty('--scroll-scale', scale.toFixed(3))
        heroVisualRef.current.style.setProperty('--scroll-ty', `${ty.toFixed(1)}px`)
      }
      if (heroGlowRef.current) {
        const glowScale = 1 + heroProgress * 0.35
        const glowOpacity = Math.max(0.25, 0.9 - heroProgress * 0.45)
        heroGlowRef.current.style.transform = `scale(${glowScale.toFixed(3)})`
        heroGlowRef.current.style.opacity = glowOpacity.toFixed(3)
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

  // 2. Hero 晶体 3D 鼠标陀螺仪跟手倾角
  const handleStageMove = (e) => {
    const stage = heroStageRef.current
    const visual = heroVisualRef.current
    if (!stage || !visual) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = stage.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    visual.style.setProperty('--rx', `${(-ny * 16).toFixed(2)}deg`)
    visual.style.setProperty('--ry', `${(nx * 18).toFixed(2)}deg`)
  }

  const handleStageLeave = () => {
    const visual = heroVisualRef.current
    if (!visual) return
    visual.style.setProperty('--rx', '0deg')
    visual.style.setProperty('--ry', '0deg')
  }

  // 3. Bento 卡片 Apple 钛金属柔和追光
  const handleBentoMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--bx', `${(e.clientX - rect.left).toFixed(1)}px`)
    e.currentTarget.style.setProperty('--by', `${(e.clientY - rect.top).toFixed(1)}px`)
  }

  // 4. 分节滚动浮现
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
    <div className={s.page} data-apple-mode={mode}>
      {/* Apple 48px 导航下方极细滚动进度光条 */}
      <div className={s.progressTrack} aria-hidden="true">
        <span ref={progressRef} className={s.progressFill} />
      </div>

      {/* Band 1: Pure Black Keynote Hero */}
      <section className={s.heroBand}>
        <div className={s.heroInner}>
          <p className={`${s.heroEyebrow} ${s.introStep1}`}>
            颢华科技 · {author?.name || 'FHH'}
          </p>
          <h1 className={`${s.heroTitle} ${s.introStep2}`}>
            把复杂系统，
            <br />
            做到如直觉般自然。
          </h1>
          <p className={`${s.heroSubtitle} ${s.introStep3}`}>
            {author?.role || '全栈工程师 / AI 工程实践'}。以严谨的架构设计与精细的交互工艺，打造经得起线上考验的软件产品。
          </p>
          <div className={`${s.heroCtaRow} ${s.introStep4}`}>
            <Link href="/projects" className={s.appleBlueBtn}>
              探索作品
            </Link>
            <Link href="/notes" className={s.appleLinkDark}>
              阅读技术笔记 <span aria-hidden="true">›</span>
            </Link>
          </div>

          {/* 居中钛金属光晕 3D 晶体展台（支持鼠标 3D 倾角 + 滚动平滑缩放） */}
          <div
            ref={heroStageRef}
            className={`${s.heroStage} ${s.introStep5}`}
            onPointerMove={handleStageMove}
            onPointerLeave={handleStageLeave}
          >
            <div ref={heroGlowRef} className={s.stageGlow} aria-hidden="true" />
            <div className={s.stageOrbit} aria-hidden="true" />
            <div ref={heroVisualRef} className={s.stageVisual}>
              <img
                src="/images/brand-icon.png"
                alt="颢华科技"
                width={184}
                height={184}
                draggable={false}
                className={s.stageIcon}
              />
            </div>
            <div className={s.stageFloor} aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* Band 2: Dark Featured Project Bento (100% 真实数据库项目) */}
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

      {/* Band 3: Classic Apple Light Gray (#f5f5f7) Real-Data Notes + Dynamic Tag Filter */}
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

          {/* 基于真实文章标签的 Apple 胶囊筛选条 */}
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

      {/* Band 4: Minimal Apple Closing CTA */}
      <section className={`${s.closingBand} ${s.reveal}`}>
        <div className={s.closingGlow} aria-hidden="true" />
        <div className={s.closingInner}>
          <h2>期待与你一起，构建下一代产品。</h2>
          <p>{author?.name || 'FHH'} · {author?.role || '全栈工程师 / AI 工程实践'} · 颢华科技</p>
          <div className={s.heroCtaRow}>
            <Link href="/about" className={s.appleBlueBtn}>
              关于我与联系方式
            </Link>
            <Link href="/" className={s.appleLinkDark}>
              返回默认首页 <span aria-hidden="true">›</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
