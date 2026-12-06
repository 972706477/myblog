'use client'

import {useState} from 'react'
import NoteList from './NoteList.jsx'
import s from './NotesView.module.css'

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

// 笔记列表视图：M3 Filter Chips + 分组列表面板
export default function NotesView({notes}) {
  const [activeTag, setActiveTag] = useState('全部')
  const allTags = [...new Set(notes.flatMap((n) => n.tags ?? []))]
  const visible = activeTag === '全部' ? notes : notes.filter((n) => (n.tags ?? []).includes(activeTag))

  return (
    <div className={`m3-container ${s.page}`}>
      <header className="m3-page-header">
        <h1>技术笔记</h1>
        <p>学 React、学工程化的过程记录。项目里用到的技术，这里展开讲。</p>
      </header>

      <div className={s.toolbar}>
        <div className={s.chips} role="group" aria-label="按标签筛选笔记">
          {['全部', ...allTags].map((tag) => {
            const active = activeTag === tag
            return (
              <button
                key={tag}
                type="button"
                className="m3-chip"
                aria-pressed={active}
                onClick={() => setActiveTag(tag)}
              >
                {active && <CheckIcon />}
                <span>{tag}</span>
              </button>
            )
          })}
        </div>
        <span className={s.count}>共 {visible.length} 篇</span>
      </div>

      {visible.length === 0 ? (
        <div className="m3-empty">
          <h2>这个标签下还没有笔记</h2>
          <p>换一个标签看看。</p>
          <button type="button" className="m3-btn-tonal" onClick={() => setActiveTag('全部')}>
            查看全部笔记
          </button>
        </div>
      ) : (
        <NoteList list={visible} />
      )}
    </div>
  )
}
