'use client'

import {useEffect, useRef, useState} from 'react'
import Link from 'next/link'
import {ProfileParticles} from './QuietEffects'
import {pulseSpring, runStaggerEntrance} from '@/lib/motion'
import s from './AboutView.module.css'

// 关于页视图：科技风 12 列栅格展示（数据由服务端页面传入）
export default function AboutView({projects, notes, author}) {
  const [copiedPhone, setCopiedPhone] = useState(false)
  const pageRef = useRef(null)
  const finished = projects.filter((p) => p.status === '已完成').length
  const building = projects.filter((p) => p.status === '进行中').length

  useEffect(() => {
    return runStaggerEntrance(pageRef.current, '[data-motion="about-block"]', {
      y: 20,
      duration: 540,
      step: 75,
    })
  }, [])

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText('13425755092')
      setCopiedPhone(true)
      window.setTimeout(() => setCopiedPhone(false), 2000)
    } catch {
      // Clipboard API 不可用时静默忽略
    }
  }

  return (
    <div ref={pageRef} className={`m3-container ${s.page}`}>
      <div className="m3-grid">
        {/* 个人介绍通栏（12 列） */}
        <section className={s.heroBlock} data-motion="about-block" aria-labelledby="about-title">
          <div className={s.heroMain}>
            <div className={s.avatar}>
              <img
                src="/images/author-avatar.jpg?v=2"
                alt={author.name || '作者头像'}
                className={s.avatarImg}
              />
            </div>
            <div className={s.heroText}>
              <h1 id="about-title">关于我</h1>
              <p>{author.bio}</p>
            </div>
          </div>
          <div className={s.statsLine}>
            {author.role} · 已完成 {finished} 个项目 · 进行中 {building} 个 · 写下 {notes.length} 篇笔记
          </div>
        </section>

        {/* 互动粒子展示条（12 列） */}
        <div className={s.particlesFrame} data-motion="about-block">
          <ProfileParticles />
        </div>

        {/* 两列：左 6 列在做什么，右 6 列常用技术 */}
        <section className={s.bentoHalf} data-motion="about-block" aria-labelledby="doing-title">
          <h2 id="doing-title">我在做什么</h2>
          <p>
            专注把真实业务里的复杂需求做成顺手的系统——从可配置检测报告引擎、大批量数据导出优化，
            到跨境电商管理平台，一直在一线打磨业务架构与线上稳定性。平时也热衷借助 AI 做 vibe coding、
            折腾 Agent 落地，把踩过的坑和工程复盘都沉淀在这里。
          </p>
          <div className={s.chips}>
            {['全栈开发', '业务架构', 'AI工程', 'VibeCoding', '工程复盘'].map((item) => (
              <span key={item}>#{item}</span>
            ))}
          </div>
        </section>

        <section className={s.bentoHalf} data-motion="about-block" aria-labelledby="stack-title">
          <h2 id="stack-title">常用的技术</h2>
          <dl className={s.kvList}>
            <div className={s.kvRow}>
              <dt>后端开发</dt>
              <dd>Java / PHP / Node.js</dd>
            </div>
            <div className={s.kvRow}>
              <dt>前端开发</dt>
              <dd>Vue / JavaScript / TypeScript</dd>
            </div>
            <div className={s.kvRow}>
              <dt>部署与数据</dt>
              <dd>Nginx / MySQL / 线上发版运维</dd>
            </div>
            <div className={s.kvRow}>
              <dt>AI 与效率</dt>
              <dd>Agent 实践 / Vibe Coding / 大模型集成</dd>
            </div>
            <div className={s.kvRow}>
              <dt>关注方向</dt>
              <dd>复杂业务建模、批量导出优化、AI 工程化</dd>
            </div>
          </dl>
        </section>

        {/* 联系我（与首页一致：直接展示电话与微信二维码） */}
        <section className={s.contactCard} data-motion="about-block" aria-labelledby="contact-title">
          <div className={s.contactLeft}>
            <div className={s.contactText}>
              <span className={s.contactKicker}>直接联系</span>
              <h2 id="contact-title">很高兴认识你</h2>
              <p>项目交流、技术合作或简单问候，都欢迎随时联系。</p>
            </div>

            <div className={s.contactPhoneRow}>
              <a className={s.contactPhoneLink} href="tel:13425755092" aria-label="拨打电话 13425755092">
                <span className={s.contactPhoneIcon} aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </span>
                <span className={s.contactPhoneMeta}>
                  <small>电话联系</small>
                  <strong>134 2575 5092</strong>
                </span>
              </a>
              <button
                type="button"
                className={s.contactCopyBtn}
                onClick={(e) => {
                  pulseSpring(e.currentTarget, {scale: 0.92})
                  void handleCopyPhone()
                }}
              >
                {copiedPhone ? '已复制' : '复制号码'}
              </button>
            </div>

            <div className={s.contactActions}>
              <Link href="/projects" className="m3-btn-filled">
                浏览全部作品
              </Link>
              <Link href="/notes" className="m3-btn-text">
                阅读技术笔记
              </Link>
            </div>
          </div>

          <figure className={s.contactQr}>
            <div className={s.contactQrFrame}>
              <img
                src="/images/wechat-qr.png"
                alt="我的微信二维码，使用微信扫一扫添加好友"
                width="148"
                height="148"
              />
            </div>
            <figcaption>微信扫一扫 · 添加好友</figcaption>
          </figure>
        </section>
      </div>
    </div>
  )
}
