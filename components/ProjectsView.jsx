'use client'

import {useEffect, useRef, useState} from 'react'
import ProjectCard from './ProjectCard.jsx'
import {pulseSpring, runStaggerEntrance} from '@/lib/motion'
import s from './ProjectsView.module.css'

// 作品列表视图：分段式技术栈选项卡 + 12 列科技面板网格
export default function ProjectsView({projects}) {
  const [activeTag, setActiveTag] = useState('全部')
  const pageRef = useRef(null)
  const gridRef = useRef(null)
  const allTags = [...new Set(projects.flatMap((p) => p.stack ?? []))]
  const visible = activeTag === '全部' ? projects : projects.filter((p) => (p.stack ?? []).includes(activeTag))

  useEffect(() => {
    return runStaggerEntrance(pageRef.current, '.m3-page-header, [data-motion="toolbar"]', {
      y: 16,
      duration: 480,
      step: 60,
    })
  }, [])

  useEffect(() => {
    return runStaggerEntrance(gridRef.current, ':scope > *', {
      y: 20,
      duration: 480,
      step: 55,
    })
  }, [activeTag])

  return (
    <div ref={pageRef} className={`m3-container ${s.page}`}>
      <header className="m3-page-header">
        <h1>我的作品</h1>
        <p>做过的项目和折腾过的玩意，每个都写了背景、技术点和踩坑记录。</p>
      </header>

      <div className={s.toolbar} data-motion="toolbar">
        <div className="m3-tabs" role="tablist" aria-label="按技术栈筛选项目">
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
        <div ref={gridRef} className="m3-grid">
          {visible.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      )}
    </div>
  )
}
