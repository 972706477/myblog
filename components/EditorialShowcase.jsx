'use client'

import {useMemo, useState} from 'react'
import Link from 'next/link'
import s from './EditorialShowcase.module.css'

const RIBBON_WORDS = [
  'SYSTEM ARCHITECTURE',
  'FULL-STACK CRAFT',
  'AI AGENT SYSTEMS',
  'SWISS GRID EDITION',
  'HAOHUA TECH 2026',
]

export default function EditorialShowcase({projects = [], notes = [], author}) {
  const [hoverIdx, setHoverIdx] = useState(0)
  const previewProject = projects[hoverIdx] ?? projects[0] ?? null
  const latestNotes = useMemo(
    () => [...notes].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6),
    [notes]
  )

  return (
    <div className={s.page}>
      {/* 顶部瑞士国际主义巨幅刊头 */}
      <header className={s.masthead}>
        <div className={s.metaStrip}>
          <span>NO. 01 — EDITION 2026</span>
          <span>HAOHUA TECH // {author?.name || 'FHH'}</span>
          <span className={s.redDotWrap}>
            <span className={s.redDot} />
            <span>AVAILABLE FOR TECHNICAL INTERVIEW</span>
          </span>
        </div>

        <div className={s.heroSplit}>
          <div className={s.heroBig}>
            <h1 className={s.displayTitle}>
              SYSTEMS
              <br />
              <span>&amp; CRAFT</span>
              <span className={s.redSlash}>/26</span>
            </h1>
          </div>

          <div className={s.heroAside}>
            <p className={s.manifesto}>
              用严谨的架构思维拆解复杂业务，以克制的排版与交互呈现清晰体验。这里收录 {author?.name || 'FHH'} 的全栈工程项目、大批量高并发实践与 AI Agent 落地复盘。
            </p>
            <div className={s.asideStats}>
              <div>
                <strong>{String(projects.length).padStart(2, '0')}</strong>
                <span>PROJECTS</span>
              </div>
              <div>
                <strong>{String(notes.length).padStart(2, '0')}</strong>
                <span>ARTICLES</span>
              </div>
              <Link href="/projects" className={s.redCta}>
                EXPLORE ALL ↗
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* 全宽反色动态排版飘带 */}
      <div className={s.ribbon} aria-hidden="true">
        <div className={s.ribbonTrack}>
          {[...RIBBON_WORDS, ...RIBBON_WORDS, ...RIBBON_WORDS].map((word, idx) => (
            <span key={idx} className={s.ribbonWord}>
              {word} <span className={s.ribbonRed}>●</span>
            </span>
          ))}
        </div>
      </div>

      {/* 全宽交互式项目目录 + 右侧实时视觉预览 */}
      <section className={s.workBand}>
        <div className={s.workIndexCol}>
          <div className={s.bandHead}>
            <span>01 / SELECTED WORKS</span>
            <Link href="/projects">INDEX →</Link>
          </div>

          <div className={s.workList}>
            {projects.map((p, idx) => (
              <Link
                key={p.slug}
                href={`/projects/${p.slug}`}
                className={`${s.workRow} ${idx === hoverIdx ? s.workRowActive : ''}`}
                onMouseEnter={() => setHoverIdx(idx)}
              >
                <span className={s.workNum}>0{idx + 1}</span>
                <div className={s.workTitleWrap}>
                  <h2>{p.name}</h2>
                  <p>{p.tagline}</p>
                </div>
                <span className={s.workYear}>{p.year || '2026'}</span>
                <span className={s.workArrow}>↗</span>
              </Link>
            ))}
          </div>
        </div>

        <div className={s.workPreviewCol}>
          {previewProject ? (
            <Link href={`/projects/${previewProject.slug}`} className={s.previewFrame}>
              <div className={s.previewTop}>
                <span>FIG. 0{hoverIdx + 1}</span>
                <span>{previewProject.status || 'DEPLOYED'}</span>
              </div>
              {previewProject.coverUrl ? (
                <div className={s.previewImgBox}>
                  <img src={previewProject.coverUrl} alt={previewProject.name} />
                </div>
              ) : (
                <div className={s.previewEmpty}>{previewProject.name}</div>
              )}
              <div className={s.previewFoot}>
                <strong>{previewProject.name}</strong>
                <span>{(previewProject.stack ?? []).join(' / ')}</span>
              </div>
            </Link>
          ) : null}
        </div>
      </section>

      {/* 全宽瑞士三栏文章归档网格 */}
      <section className={s.notesBand}>
        <div className={s.bandHead}>
          <span>02 / ENGINEERING NOTES &amp; FIELD ESSAYS</span>
          <Link href="/notes">VIEW ALL ({notes.length}) →</Link>
        </div>

        <div className={s.swissGrid}>
          {latestNotes.map((n, idx) => (
            <Link key={n.slug} href={`/notes/${n.slug}`} className={s.swissCell}>
              <div className={s.cellTop}>
                <span className={s.cellNum}>0{idx + 1}</span>
                <time>{String(n.date ?? '').slice(0, 10)}</time>
              </div>
              <h3>{n.title}</h3>
              <p>{n.excerpt}</p>
              <div className={s.cellFoot}>
                <div className={s.cellTags}>
                  {(n.tags ?? []).slice(0, 3).map((tag) => (
                    <span key={tag}>#{tag}</span>
                  ))}
                </div>
                <span className={s.cellRead}>READ ↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
