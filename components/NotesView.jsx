'use client'

import {useEffect, useRef, useState} from 'react'
import NoteList from './NoteList.jsx'
import {pulseSpring, runStaggerEntrance} from '@/lib/motion'
import s from './NotesView.module.css'

// 笔记列表视图：分段式标签选项卡 + 科技索引列表
export default function NotesView({notes}) {
  const [activeTag, setActiveTag] = useState('全部')
  const pageRef = useRef(null)
  const listWrapRef = useRef(null)
  const allTags = [...new Set(notes.flatMap((n) => n.tags ?? []))]
  const visible = activeTag === '全部' ? notes : notes.filter((n) => (n.tags ?? []).includes(activeTag))

  useEffect(() => {
    return runStaggerEntrance(pageRef.current, '.m3-page-header, [data-motion="toolbar"]', {
      y: 16,
      duration: 480,
      step: 60,
    })
  }, [])

  useEffect(() => {
    return runStaggerEntrance(listWrapRef.current, 'a', {
      y: 14,
      duration: 420,
      step: 42,
    })
  }, [activeTag])

  return (
    <div ref={pageRef} className={`m3-container ${s.page}`}>
      <header className="m3-page-header">
        <h1>技术笔记</h1>
        <p>记录真实项目里的技术选型、线上踩坑与工程复盘。问题怎么来的、怎么解的，这里展开讲。</p>
      </header>

      <div className={s.toolbar} data-motion="toolbar">
        <div className="m3-tabs" role="tablist" aria-label="按标签筛选笔记">
          {['全部', ...allTags].map((tag) => {
            const active = activeTag === tag
            return (
              <button
                key={tag}
                type="button"
                role="tab"
                className="m3-tab"
                aria-selected={active}
                onClick={(e) => {
                  pulseSpring(e.currentTarget, {scale: 0.94})
                  setActiveTag(tag)
                }}
              >
                {tag}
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
        <div ref={listWrapRef}>
          <NoteList list={visible} />
        </div>
      )}
    </div>
  )
}
