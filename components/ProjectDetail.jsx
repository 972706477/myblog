'use client'

import {useEffect, useMemo, useState} from 'react'
import Link from 'next/link'
import {Markdown} from '@astryxdesign/core/Markdown'
import {createMarkdownHeadingLinks} from '@astryxdesign/core/Markdown/plugins'
import {Outline, useOutlineFromMarkdown} from '@astryxdesign/core/Outline'
import ReadingProgress from './ReadingProgress'
import {author} from '@/author.js'
import s from './DetailView.module.css'

function ChevronLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  )
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  )
}

const statusBadgeClass = {
  进行中: 'm3-badge m3-badge-primary',
  已完成: 'm3-badge m3-badge-tertiary',
  已归档: 'm3-badge',
}

// 项目详情视图：M3 12 列栅格（8 列正文 + 4 列粘性信息与目录栏）
export default function ProjectDetail({project, newer, older, recommendations}) {
  const headingPlugins = useMemo(() => [createMarkdownHeadingLinks()], [])
  const tocItems = useOutlineFromMarkdown(project.content, {plugins: headingPlugins})

  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const updateProgress = () => {
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - doc.clientHeight
      setProgress(scrollable > 0 ? Math.round((doc.scrollTop / scrollable) * 100) : 0)
    }
    window.addEventListener('scroll', updateProgress, {passive: true})
    updateProgress()
    return () => window.removeEventListener('scroll', updateProgress)
  }, [])

  const hasLinks = project.demoUrl || project.repoUrl

  return (
    <div className={`m3-container ${s.page}`}>
      <ReadingProgress value={progress} />

      <header className={s.headerBlock}>
        <Link href="/projects" className={s.backLink}>
          <ChevronLeft />
          <span>返回作品列表</span>
        </Link>
        <h1 className={s.title}>{project.name}</h1>
        {project.tagline && <p className={s.subtitle}>{project.tagline}</p>}
        <div className={s.metaRow}>
          <span className={statusBadgeClass[project.status] ?? 'm3-badge'}>{project.status}</span>
          <span>{project.year}</span>
        </div>
        {(project.stack ?? []).length > 0 && (
          <div className={s.tagsRow}>
            {project.stack.map((tech) => (
              <span key={tech} className="m3-badge m3-badge-secondary">
                {tech}
              </span>
            ))}
          </div>
        )}
      </header>

      <div className={`m3-grid ${s.contentGrid}`}>
        <article className={s.articleCol}>
          <div className={s.articleSurface}>
            {project.coverUrl && (
              <img src={project.coverUrl} alt="" className={s.coverHero} />
            )}
            <Markdown headingLevelStart={2} plugins={headingPlugins} contentWidth="100%">
              {project.content}
            </Markdown>
          </div>
        </article>

        <aside className={s.railCol} aria-label="项目信息与目录">
          <div className={s.railCard}>
            <h2 className={s.railTitle}>项目信息</h2>
            <dl className={s.kvList}>
              <div className={s.kvRow}>
                <dt>年份</dt>
                <dd>{project.year}</dd>
              </div>
              <div className={s.kvRow}>
                <dt>状态</dt>
                <dd>{project.status}</dd>
              </div>
              <div className={s.kvRow}>
                <dt>作者</dt>
                <dd>{author.name}</dd>
              </div>
              <div className={s.kvRow}>
                <dt>技术栈</dt>
                <dd>{(project.stack ?? []).join('、')}</dd>
              </div>
            </dl>
            {hasLinks && (
              <div className={s.railActions}>
                {project.demoUrl && (
                  <a href={project.demoUrl} target="_blank" rel="noreferrer" className="m3-btn-filled">
                    在线演示
                  </a>
                )}
                {project.repoUrl && (
                  <a href={project.repoUrl} target="_blank" rel="noreferrer" className="m3-btn-tonal">
                    源代码
                  </a>
                )}
              </div>
            )}
          </div>

          {tocItems.length > 0 && (
            <div className={s.railCard}>
              <h2 className={s.railTitle}>本页目录</h2>
              <Outline items={tocItems} density="compact" label="项目详情目录" />
            </div>
          )}
        </aside>
      </div>

      {(older || newer) && (
        <nav className="m3-grid" aria-label="项目上下篇导航">
          {older && (
            <Link href={`/projects/${older.slug}`} className={s.pagerCard}>
              <span className={s.pagerLabel}>
                <ChevronLeft />
                <span>更早的项目</span>
              </span>
              <span className={s.pagerTitle}>{older.name}</span>
            </Link>
          )}
          {newer && (
            <Link href={`/projects/${newer.slug}`} className={`${s.pagerCard} ${s.pagerRight}`}>
              <span className={s.pagerLabel}>
                <span>更新的项目</span>
                <ChevronRight />
              </span>
              <span className={s.pagerTitle}>{newer.name}</span>
            </Link>
          )}
        </nav>
      )}

      <div>
        <Link href="/projects" className="m3-btn-outlined">
          回到全部作品
        </Link>
      </div>

      {recommendations}
    </div>
  )
}
