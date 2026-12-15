'use client'

import {useEffect, useMemo, useRef, useState} from 'react'
import Link from 'next/link'
import s from './AppleShowcase.module.css'

const PILLARS = [
  {
    id: 'backend',
    tab: '高并发架构',
    eyebrow: 'Performance',
    headline: '十万级任务，\n举重若轻。',
    desc: '针对大批量生成、导出与下载场景，拆分数据写入、异步渲染与流式归档，将原本数分钟的阻塞流程重构为稳定可控的分片流水线。',
    stats: [
      {num: '10W+', label: '单批次稳定处理规模'},
      {num: '10×', label: '流式导出内存占用降低'},
      {num: '99.9%', label: '断点续传任务完成率'},
    ],
  },
  {
    id: 'frontend',
    tab: '界面与交互',
    eyebrow: 'Craft',
    headline: '每一帧交互，\n都有物理反馈。',
    desc: '从 Vue / React 工程架构到 Next.js SSR 与原生 Canvas 动效，坚持以克制的视觉层级、严密的栅格秩序与 60fps 交互打磨产品体验。',
    stats: [
      {num: '60fps', label: '原生动画帧率目标'},
      {num: '12 列', label: '全站响应式栅格秩序'},
      {num: '0 依赖', label: '核心微交互纯原生实现'},
    ],
  },
  {
    id: 'ai',
    tab: 'AI Agent 落地',
    eyebrow: 'Intelligence',
    headline: '让大模型，\n真正进入生产链路。',
    desc: '深耕多模型切换治理、上下文工程与流式工具调用，解决真实业务中模型漂移、长输出稳定性与工程化集成难题。',
    stats: [
      {num: 'SSE', label: '全链路流式响应体验'},
      {num: 'RAG', label: '结构化业务知识检索'},
      {num: 'Multi', label: '多模型无感平滑切换'},
    ],
  },
]

export default function AppleShowcase({projects = [], notes = [], author}) {
  const heroVisualRef = useRef(null)
  const [pillarIdx, setPillarIdx] = useState(0)
  const [projIdx, setProjIdx] = useState(0)

  const activePillar = PILLARS[pillarIdx] ?? PILLARS[0]
  const featured = projects[projIdx] ?? projects[0] ?? null
  const latestNotes = useMemo(
    () => [...notes].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6),
    [notes]
  )

  // Apple 风格滚动视差（仅驱动 Hero 中心晶体缩放与轻微景深）
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const el = heroVisualRef.current
        if (!el) return
        const y = Math.min(window.scrollY, 640)
        const progress = y / 640
        const scale = 1 + progress * 0.14
        const ty = progress * 28
        el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
      })
    }
    window.addEventListener('scroll', onScroll, {passive: true})
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // 滚动进入视野优雅浮现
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
      {threshold: 0.12}
    )
    nodes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])

  return (
    <div className={s.page}>
      {/* Band 1: Pure Black Keynote Hero */}
      <section className={s.heroBand}>
        <div className={s.heroInner}>
          <p className={s.heroEyebrow}>颢华科技 · {author?.name || 'FHH'}</p>
          <h1 className={s.heroTitle}>
            把复杂系统，
            <br />
            做到如直觉般自然。
          </h1>
          <p className={s.heroSubtitle}>
            全栈工程师与 AI 工程实践者。以严谨的架构设计与精细的交互工艺，打造经得起线上考验的软件产品。
          </p>
          <div className={s.heroCtaRow}>
            <Link href="/projects" className={s.appleBlueBtn}>
              探索作品
            </Link>
            <Link href="/notes" className={s.appleLinkDark}>
              阅读技术笔记 <span aria-hidden="true">›</span>
            </Link>
          </div>

          {/* 居中钛金属光晕晶体展台（随滚动轻微缩放） */}
          <div className={s.heroStage}>
            <div className={s.stageGlow} aria-hidden="true" />
            <div ref={heroVisualRef} className={s.stageVisual}>
              <img
                src="/images/brand-icon.png"
                alt="颢华科技"
                width={184}
                height={184}
                className={s.stageIcon}
              />
            </div>
            <div className={s.stageFloor} aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* Band 2: Dark Bento — Featured Project Keynote */}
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
            <div className={s.bentoHeroCard}>
              <div className={s.bentoHeroTop}>
                <div className={s.bentoHeroText}>
                  <span className={s.bentoTag}>
                    {featured.year || '2026'} · {featured.status || '已上线'}
                  </span>
                  <h3>{featured.name}</h3>
                  <p>{featured.tagline}</p>
                  <div className={s.bentoActions}>
                    <Link href={`/projects/${featured.slug}`} className={s.appleBlueBtnSm}>
                      深入了解
                    </Link>
                    <span className={s.stackInline}>
                      {(featured.stack ?? []).join(' · ')}
                    </span>
                  </div>
                </div>
              </div>

              {featured.coverUrl && (
                <Link href={`/projects/${featured.slug}`} className={s.bentoCoverLink}>
                  <img src={featured.coverUrl} alt={featured.name} className={s.bentoCoverImg} />
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Band 3: Dark Interactive Engineering Pillars (Apple M-Chip Spec Style) */}
      <section className={`${s.darkBandAlt} ${s.reveal}`}>
        <div className={s.bandWrap}>
          <div className={s.pillarHead}>
            <p className={s.kickerDark}>{activePillar.eyebrow}</p>
            <div className={s.pillarTabs} role="tablist" aria-label="核心工程维度">
              {PILLARS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === pillarIdx}
                  className={`${s.pillarTab} ${idx === pillarIdx ? s.pillarTabActive : ''}`}
                  onClick={() => setPillarIdx(idx)}
                >
                  {item.tab}
                </button>
              ))}
            </div>
          </div>

          <div className={s.pillarGrid}>
            <div className={s.pillarCopy}>
              <h3>{activePillar.headline}</h3>
              <p>{activePillar.desc}</p>
            </div>
            <div className={s.pillarStats}>
              {activePillar.stats.map((st) => (
                <div key={st.label} className={s.statTile}>
                  <strong>{st.num}</strong>
                  <span>{st.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Classic Apple Light Gray (#f5f5f7) Editorial Notes Band */}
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

          <div className={s.notesGrid}>
            {latestNotes.map((n) => (
              <Link key={n.slug} href={`/notes/${n.slug}`} className={s.noteCard}>
                <div className={s.noteMetaTop}>
                  <time>{String(n.date ?? '').slice(0, 10)}</time>
                  <span>{n.readingTime} 分钟阅读</span>
                </div>
                <h3>{n.title}</h3>
                <p>{n.excerpt}</p>
                <div className={s.noteCardFoot}>
                  <div className={s.noteTags}>
                    {(n.tags ?? []).slice(0, 2).map((tag) => (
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
        <div className={s.closingInner}>
          <h2>期待与你一起，构建下一代产品。</h2>
          <p>{author?.name || 'FHH'} · 全栈工程师 / AI 工程实践 · 颢华科技</p>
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
