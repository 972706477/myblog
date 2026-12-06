'use client'

import Link from 'next/link'
import {ProfileParticles} from './QuietEffects'
import s from './AboutView.module.css'

// 关于页视图：M3 12 列 Bento 布局（数据由服务端页面传入）
export default function AboutView({projects, notes, author}) {
  const finished = projects.filter((p) => p.status === '已完成').length
  const building = projects.filter((p) => p.status === '进行中').length

  return (
    <div className={`m3-container ${s.page}`}>
      <div className="m3-grid">
        {/* 个人介绍通栏（12 列） */}
        <section className={s.heroCard} aria-labelledby="about-title">
          <div className={s.heroMain}>
            <span className={s.avatar} aria-hidden="true">
              {Array.from(author.name || 'A')[0]}
            </span>
            <div className={s.heroText}>
              <h1 id="about-title">关于我</h1>
              <p>{author.bio}</p>
            </div>
          </div>
          <div className={s.statsRow}>
            <span className="m3-badge m3-badge-secondary">{author.role}</span>
            <span className="m3-badge m3-badge-tertiary">已完成 {finished} 个项目</span>
            <span className="m3-badge m3-badge-primary">进行中 {building} 个</span>
            <span className="m3-badge">写下 {notes.length} 篇笔记</span>
          </div>
        </section>

        {/* 互动粒子展示条（12 列） */}
        <div className={s.particlesFrame}>
          <ProfileParticles />
        </div>

        {/* 两列 Bento：左 6 列在做什么，右 6 列常用技术 */}
        <section className={s.bentoHalf} aria-labelledby="doing-title">
          <h2 id="doing-title">我在做什么</h2>
          <p>
            一半时间在做小玩意：桌面小组件、命令行工具、本地笔记器——都是给自己用、
            解决具体问题的东西。另一半时间在学 React，把学到的东西写成笔记。
            这个站点就是两者的交汇处。
          </p>
          <div className={s.chips}>
            {['小工具', '桌面应用', '命令行', '网页', 'React'].map((item) => (
              <span key={item} className="m3-badge m3-badge-secondary">
                {item}
              </span>
            ))}
          </div>
        </section>

        <section className={s.bentoHalf} aria-labelledby="stack-title">
          <h2 id="stack-title">常用的技术</h2>
          <dl className={s.kvList}>
            <div className={s.kvRow}>
              <dt>主力框架</dt>
              <dd>React 19 + Next.js</dd>
            </div>
            <div className={s.kvRow}>
              <dt>设计规范</dt>
              <dd>Material Design 3 + 12 列响应式栅格</dd>
            </div>
            <div className={s.kvRow}>
              <dt>语言</dt>
              <dd>JavaScript / TypeScript</dd>
            </div>
            <div className={s.kvRow}>
              <dt>其他</dt>
              <dd>Node.js、Canvas、Markdown</dd>
            </div>
            <div className={s.kvRow}>
              <dt>在学</dt>
              <dd>React 深入、工程化、交互细节</dd>
            </div>
          </dl>
        </section>

        {/* 联系我（12 列 Primary Container 卡片） */}
        <section className={s.contactCard} aria-labelledby="contact-title">
          <div className={s.contactText}>
            <h2 id="contact-title">联系我</h2>
            <p>对某个项目感兴趣，或者有改进建议？欢迎翻看作品集或回到首页查看隐藏联系卡。</p>
          </div>
          <div className={s.contactActions}>
            <Link href="/projects" className="m3-btn-filled">
              浏览全部作品
            </Link>
            <Link href="/notes" className="m3-btn-tonal">
              阅读技术笔记
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
