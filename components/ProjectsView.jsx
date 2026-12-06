'use client'

import {useState} from 'react'
import ProjectCard from './ProjectCard.jsx'
import s from './ProjectsView.module.css'

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

// 作品列表视图：M3 Filter Chips + 12 列栅格卡片
export default function ProjectsView({projects}) {
  const [activeTag, setActiveTag] = useState('全部')
  const allTags = [...new Set(projects.flatMap((p) => p.stack ?? []))]
  const visible = activeTag === '全部' ? projects : projects.filter((p) => (p.stack ?? []).includes(activeTag))

  return (
    <div className={`m3-container ${s.page}`}>
      <header className="m3-page-header">
        <h1>我的作品</h1>
        <p>做过的项目和折腾过的玩意，每个都写了背景、技术点和踩坑记录。</p>
      </header>

      <div className={s.toolbar}>
        <div className={s.chips} role="group" aria-label="按技术栈筛选项目">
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
        <span className={s.count}>共 {visible.length} 个项目</span>
      </div>

      {visible.length === 0 ? (
        <div className="m3-empty">
          <h2>这个技术栈下还没有项目</h2>
          <p>换一个标签看看。</p>
          <button type="button" className="m3-btn-tonal" onClick={() => setActiveTag('全部')}>
            查看全部项目
          </button>
        </div>
      ) : (
        <div className="m3-grid">
          {visible.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      )}
    </div>
  )
}
