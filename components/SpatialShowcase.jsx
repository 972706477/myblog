'use client'

import {useEffect, useMemo, useRef, useState} from 'react'
import Link from 'next/link'
import s from './SpatialShowcase.module.css'

const STACK_ORBS = [
  {label: 'Java / Spring', sub: '高并发后端引擎', hue: '#38bdf8', val: '94%'},
  {label: 'Vue / React', sub: '现代全栈前端', hue: '#818cf8', val: '92%'},
  {label: 'AI Agent', sub: 'RAG & 流式落地', hue: '#c084fc', val: '89%'},
  {label: 'Nginx / MySQL', sub: '线上性能与发版', hue: '#2dd4bf', val: '88%'},
]

export default function SpatialShowcase({projects = [], notes = [], author}) {
  const stageRef = useRef(null)
  const [activeTab, setActiveTab] = useState('overview') // overview | projects | notes
  const [selectedProj, setSelectedProj] = useState(0)

  const featured = projects[selectedProj] ?? projects[0] ?? null
  const latestNotes = useMemo(
    () => [...notes].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6),
    [notes]
  )

  // 全局鼠标空间视差（驱动流动极光球与玻璃镜面高光）
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    const tgt = {x: 0, y: 0, px: 50, py: 50}
    const cur = {x: 0, y: 0, px: 50, py: 50}

    const onMove = (e) => {
      tgt.x = (e.clientX / window.innerWidth - 0.5) * 2
      tgt.y = (e.clientY / window.innerHeight - 0.5) * 2
      tgt.px = (e.clientX / window.innerWidth) * 100
      tgt.py = (e.clientY / window.innerHeight) * 100
    }

    const tick = () => {
      cur.x += (tgt.x - cur.x) * 0.06
      cur.y += (tgt.y - cur.y) * 0.06
      cur.px += (tgt.px - cur.px) * 0.08
      cur.py += (tgt.py - cur.py) * 0.08
      el.style.setProperty('--mx', cur.x.toFixed(3))
      el.style.setProperty('--my', cur.y.toFixed(3))
      el.style.setProperty('--gx', `${cur.px.toFixed(1)}%`)
      el.style.setProperty('--gy', `${cur.py.toFixed(1)}%`)
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, {passive: true})
    raf = requestAnimationFrame(tick)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div ref={stageRef} className={s.page}>
      {/* 全屏流动液态极光流体层 */}
      <div className={s.auroraField} aria-hidden="true">
        <span className={`${s.orb} ${s.orb1}`} />
        <span className={`${s.orb} ${s.orb2}`} />
        <span className={`${s.orb} ${s.orb3}`} />
        <span className={s.cursorBloom} />
      </div>

      {/* 全宽空间窗口主舞台 */}
      <div className={s.canvas}>
        {/* 顶部空间玻璃主视窗 */}
        <section className={s.heroGlass}>
          <div className={s.heroTopBar}>
            <div className={s.glassPill}>
              <span className={s.liveDot} />
              <span>Spatial OS · 颢华科技液态空间展厅</span>
            </div>
            <div className={s.heroStatsMini}>
              <span>{projects.length} 个项目</span>
              <span>·</span>
              <span>{notes.length} 篇复盘</span>
            </div>
          </div>

          <div className={s.heroBody}>
            <div className={s.heroCopy}>
              <h1 className={s.heroTitle}>
                轻盈通透的界面，
                <br />
                承载<span className={s.gradientText}>硬核系统架构</span>
              </h1>
              <p className={s.heroSub}>
                {author?.name || 'FHH'} · 全栈工程师与 AI Agent 实践者。以 Apple VisionOS 空间计算与液态玻璃语言，重新演绎工程作品与一线技术思考。
              </p>
              <div className={s.heroBtns}>
                <Link href="/projects" className={s.glassBtnPrimary}>
                  <span>浏览全部作品</span>
                  <span>→</span>
                </Link>
                <Link href="/notes" className={s.glassBtnSecondary}>
                  <span>阅读技术笔记</span>
                </Link>
              </div>
            </div>

            <div className={s.heroCrystalPod}>
              <div className={s.crystalHalo} aria-hidden="true" />
              <img
                src="/images/brand-icon.png"
                alt="颢华科技 3D 玻璃晶体"
                width={142}
                height={142}
                className={s.crystalFloat}
              />
              <div className={s.podCaption}>
                <strong>{author?.name || 'FHH'}</strong>
                <span>Full-Stack · AI Engineering</span>
              </div>
            </div>
          </div>
        </section>

        {/* 全宽空间 Bento 玻璃矩阵 */}
        {(activeTab === 'overview' || activeTab === 'projects') && (
          <section className={s.bentoRow}>
            <div className={`${s.glassCard} ${s.featuredGlass}`}>
              <div className={s.cardHead}>
                <div>
                  <span className={s.kicker}>SPATIAL SHOWCASE</span>
                  <h2>精选项目空间视窗</h2>
                </div>
                {projects.length > 1 && (
                  <div className={s.segTabs}>
                    {projects.slice(0, 4).map((p, idx) => (
                      <button
                        key={p.slug}
                        type="button"
                        className={`${s.segBtn} ${idx === selectedProj ? s.segBtnActive : ''}`}
                        onClick={() => setSelectedProj(idx)}
                      >
                        0{idx + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {featured ? (
                <Link href={`/projects/${featured.slug}`} className={s.featuredInner}>
                  {featured.coverUrl && (
                    <div className={s.coverFrame}>
                      <img src={featured.coverUrl} alt={featured.name} />
                    </div>
                  )}
                  <div className={s.featuredMeta}>
                    <h3>{featured.name}</h3>
                    <p>{featured.tagline}</p>
                    <div className={s.chipsRow}>
                      {(featured.stack ?? []).slice(0, 4).map((t) => (
                        <span key={t} className={s.glassChip}>{t}</span>
                      ))}
                    </div>
                  </div>
                </Link>
              ) : (
                <p className={s.emptyText}>暂无项目</p>
              )}
            </div>

            <div className={`${s.glassCard} ${s.stackGlass}`}>
              <div className={s.cardHead}>
                <div>
                  <span className={s.kicker}>CORE CAPABILITIES</span>
                  <h2>核心工程能力</h2>
                </div>
              </div>
              <div className={s.orbGrid}>
                {STACK_ORBS.map((item) => (
                  <div key={item.label} className={s.orbTile} style={{'--orb-hue': item.hue}}>
                    <div className={s.orbTop}>
                      <strong>{item.label}</strong>
                      <span>{item.val}</span>
                    </div>
                    <p>{item.sub}</p>
                    <div className={s.orbBar}>
                      <span style={{width: item.val}} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {(activeTab === 'overview' || activeTab === 'notes') && (
          <section className={`${s.glassCard} ${s.notesGlass}`}>
            <div className={s.cardHead}>
              <div>
                <span className={s.kicker}>ENGINEERING JOURNAL</span>
                <h2>最新技术复盘与笔记</h2>
              </div>
              <Link href="/notes" className={s.textLink}>查看全部 →</Link>
            </div>

            <div className={s.notesGrid}>
              {latestNotes.map((n) => (
                <Link key={n.slug} href={`/notes/${n.slug}`} className={s.noteGlassTile}>
                  <div className={s.noteTop}>
                    <time>{String(n.date ?? '').slice(0, 10)}</time>
                    <span>{n.readingTime} min</span>
                  </div>
                  <h3>{n.title}</h3>
                  <p>{n.excerpt}</p>
                  {(n.tags ?? []).length > 0 && (
                    <div className={s.chipsRow}>
                      {n.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className={s.glassChip}>#{tag}</span>
                      ))}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 底部悬浮 VisionOS 玻璃 Dock */}
        <div className={s.dockWrap}>
          <nav className={s.dock} aria-label="空间视窗切换">
            {[
              {id: 'overview', label: '全景空间'},
              {id: 'projects', label: '项目聚焦'},
              {id: 'notes', label: '笔记聚焦'},
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`${s.dockBtn} ${activeTab === tab.id ? s.dockBtnActive : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </div>
  )
}
