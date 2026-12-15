'use client'

import {useEffect, useMemo, useState} from 'react'
import Link from 'next/link'
import {Markdown} from '@astryxdesign/core/Markdown'
import {createMarkdownHeadingLinks} from '@astryxdesign/core/Markdown/plugins'
import {Outline, useOutlineFromMarkdown} from '@astryxdesign/core/Outline'
import ReadingProgress from './ReadingProgress'
import {author as fallbackAuthor} from '@/author.js'
import s from './DetailView.module.css'

function ChevronLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  )
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  )
}

// 笔记详情视图：12 列科技阅读栅格（8 列正文 + 4 列粘性目录）
export default function NoteDetail({note, author = fallbackAuthor, newer, older, recommendations}) {
  const headingPlugins = useMemo(() => [createMarkdownHeadingLinks()], [])
  const tocItems = useOutlineFromMarkdown(note.content, {plugins: headingPlugins})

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

  const hasToc = tocItems.length > 0

  return (
    <div className={`m3-container ${s.page}`}>
      <ReadingProgress value={progress} />

      <header className={s.headerBlock}>
        <Link href="/notes" className={s.backLink}>
          <ChevronLeft />
          <span>返回笔记列表</span>
        </Link>
        <h1 className={s.title}>{note.title}</h1>
        <div className={s.metaRow}>
          <span className={s.authorSpan}>
            <span className={s.avatarDot} aria-hidden="true">
              {Array.from(author.name || 'A')[0]}
            </span>
            <span>{author.name}</span>
          </span>
          <span>·</span>
          <time dateTime={note.date}>{String(note.date ?? '').slice(0, 10)}</time>
          <span>·</span>
          <span>{note.readingTime} 分钟读完</span>
        </div>
        {(note.tags ?? []).length > 0 && (
          <div className={s.tagsRow}>
            {note.tags.map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </div>
        )}
      </header>

      <div className={`m3-grid ${s.contentGrid}`}>
        <article className={hasToc ? s.articleCol : s.articleColFull}>
          <div className={s.articleSurface}>
            {note.coverUrl && (
              <img src={note.coverUrl} alt="" className={s.coverHero} />
            )}
            <Markdown headingLevelStart={2} plugins={headingPlugins} contentWidth="100%">
              {note.content}
            </Markdown>
          </div>
        </article>

        {hasToc && (
          <aside className={s.railCol} aria-label="笔记目录">
            <div className={s.railCard}>
              <h2 className={s.railTitle}>本页目录</h2>
              <Outline items={tocItems} density="compact" label="笔记目录" />
            </div>
          </aside>
        )}
      </div>

      <section className={s.authorCard} aria-label="关于作者">
        <div className={s.authorMain}>
          <span className={s.authorAvatarLg} aria-hidden="true">
            {Array.from(author.name || 'A')[0]}
          </span>
          <div>
            <h3>{author.name}</h3>
            <p>{author.bio}</p>
          </div>
        </div>
        <Link href="/projects" className="m3-btn-tonal">
          看看我的作品
        </Link>
      </section>

      {(older || newer) && (
        <nav className="m3-grid" aria-label="笔记上下篇导航">
          {older && (
            <Link href={`/notes/${older.slug}`} className={s.pagerLink}>
              <span className={s.pagerLabel}>
                <ChevronLeft />
                <span>更早一篇</span>
              </span>
              <span className={s.pagerTitle}>{older.title}</span>
            </Link>
          )}
          {newer && (
            <Link href={`/notes/${newer.slug}`} className={`${s.pagerLink} ${s.pagerRight}`}>
              <span className={s.pagerLabel}>
                <span>更新一篇</span>
                <ChevronRight />
              </span>
              <span className={s.pagerTitle}>{newer.title}</span>
            </Link>
          )}
        </nav>
      )}

      {recommendations}
    </div>
  )
}
