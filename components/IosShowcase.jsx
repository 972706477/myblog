'use client'

import {useEffect, useMemo, useState} from 'react'
import Link from 'next/link'
import s from './IosShowcase.module.css'

const RINGS = [
  {label: 'Java', pct: 94, color: '#0a84ff'},
  {label: 'React', pct: 92, color: '#32ade6'},
  {label: 'AI', pct: 89, color: '#bf5af2'},
  {label: 'Nginx', pct: 88, color: '#30d158'},
]

const WALLPAPERS = [
  {id: 'twilight', label: '深邃暮蓝'},
  {id: 'aurora', label: '极光青紫'},
  {id: 'frost', label: '冷霜浅白'},
]

function RingGauge({label, pct, color}) {
  const r = 22
  const c = 2 * Math.PI * r
  const offset = c - (pct / 100) * c
  return (
    <div className={s.ringItem}>
      <div className={s.ringSvgWrap}>
        <svg width="56" height="56" viewBox="0 0 56 56">
          <circle cx="28" cy="28" r={r} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="5" />
          <circle
            cx="28"
            cy="28"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            transform="rotate(-90 28 28)"
          />
        </svg>
        <span className={s.ringPct}>{pct}</span>
      </div>
      <span className={s.ringLabel}>{label}</span>
    </div>
  )
}

export default function IosShowcase({projects = [], notes = [], author}) {
  const [timeStr, setTimeStr] = useState('09:41')
  const [dateStr, setDateStr] = useState('12月15日')
  const [islandOpen, setIslandOpen] = useState(false)
  const [wallpaper, setWallpaper] = useState('twilight')
  const [activeApp, setActiveApp] = useState(null) // 'projects' | 'notes' | 'settings' | 'contact' | 'control'

  const featured = projects[0] ?? null
  const latestNotes = useMemo(
    () => [...notes].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 4),
    [notes]
  )

  useEffect(() => {
    const sync = () => {
      const now = new Date()
      const hh = String(now.getHours()).padStart(2, '0')
      const mm = String(now.getMinutes()).padStart(2, '0')
      setTimeStr(`${hh}:${mm}`)
      setDateStr(`${now.getMonth() + 1}月${now.getDate()}日`)
    }
    sync()
    const id = window.setInterval(sync, 15000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (!activeApp) return
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveApp(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeApp])

  return (
    <div className={`${s.osScreen} ${s[`wp_${wallpaper}`]}`}>
      {/* iOS 状态栏 + 可展开灵动岛（Dynamic Island） */}
      <header className={s.statusBar}>
        <div className={s.statusLeft}>
          <span className={s.statusTime}>{timeStr}</span>
          <span className={s.statusDate}>{dateStr}</span>
        </div>

        <button
          type="button"
          className={`${s.dynamicIsland} ${islandOpen ? s.islandExpanded : ''}`}
          onClick={() => setIslandOpen((v) => !v)}
          aria-expanded={islandOpen}
          aria-label="展开或收起灵动岛状态"
        >
          <div className={s.islandCompact}>
            <img src="/images/brand-icon.png" alt="" width={18} height={18} className={s.islandIcon} />
            <span className={s.islandTitle}>颢华科技 OS</span>
            <span className={s.islandPulse} />
          </div>
          {islandOpen && (
            <div className={s.islandDetail}>
              <div className={s.islandRow}>
                <span>开发者</span>
                <strong>{author?.name || 'FHH'} · 全栈工程师</strong>
              </div>
              <div className={s.islandRow}>
                <span>线上数据</span>
                <strong>{projects.length} 个作品 · {notes.length} 篇笔记</strong>
              </div>
            </div>
          )}
        </button>

        <div className={s.statusRight}>
          <button
            type="button"
            className={s.ccTrigger}
            onClick={() => setActiveApp((cur) => (cur === 'control' ? null : 'control'))}
            title="打开控制中心"
          >
            {/* 信号 + Wi-Fi + 电量 */}
            <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden="true">
              <rect x="0" y="8" width="2.5" height="4" rx="0.8" />
              <rect x="4" y="6" width="2.5" height="6" rx="0.8" />
              <rect x="8" y="3" width="2.5" height="9" rx="0.8" />
              <rect x="12" y="0" width="2.5" height="12" rx="0.8" />
            </svg>
            <span className={s.battery}>
              <span className={s.batteryFill} />
            </span>
          </button>
        </div>
      </header>

      {/* 主桌面：iOS 18 小组件 + 精致应用图标矩阵 */}
      <main className={s.springboard}>
        <div className={s.widgetGrid}>
          {/* Widget 1: 开发者名片小组件 */}
          <button
            type="button"
            className={`${s.widget} ${s.wProfile}`}
            onClick={() => setActiveApp('settings')}
          >
            <div className={s.wProfileTop}>
              <img src="/images/brand-icon.png" alt="颢华科技" width={54} height={54} className={s.wLogo} />
              <div className={s.wIdentity}>
                <h2>{author?.name || 'FHH'}</h2>
                <span>{author?.role || '全栈工程师 / AI 工程实践'}</span>
              </div>
            </div>
            <p className={s.wBio}>
              把复杂系统做成极简体验。点击查看开发者档案与技术履历。
            </p>
            <div className={s.wStatsRow}>
              <span className={s.wPill}>{projects.length} 作品</span>
              <span className={s.wPill}>{notes.length} 笔记</span>
              <span className={s.wPillGreen}>在线可约面试</span>
            </div>
          </button>

          {/* Widget 2: iOS 电量环风格技术栈小组件 */}
          <div className={`${s.widget} ${s.wRings}`}>
            <div className={s.wHeader}>
              <span>核心技术栈</span>
              <span className={s.wSubBadge}>100%</span>
            </div>
            <div className={s.ringsRow}>
              {RINGS.map((r) => (
                <RingGauge key={r.label} {...r} />
              ))}
            </div>
          </div>

          {/* Widget 3: 精选项目照片小组件 */}
          {featured && (
            <button
              type="button"
              className={`${s.widget} ${s.wFeatured}`}
              onClick={() => setActiveApp('projects')}
            >
              {featured.coverUrl && (
                <img src={featured.coverUrl} alt={featured.name} className={s.wFeaturedImg} />
              )}
              <div className={s.wFeaturedScrim} />
              <div className={s.wFeaturedContent}>
                <span className={s.wFeaturedKicker}>精选作品 · {featured.year || '2026'}</span>
                <h3>{featured.name}</h3>
                <p>{featured.tagline}</p>
              </div>
            </button>
          )}

          {/* Widget 4: 正统 Apple 备忘录小组件 */}
          <div className={`${s.widget} ${s.wNotes}`}>
            <div className={s.notesBar}>
              <strong>备忘录</strong>
              <button type="button" onClick={() => setActiveApp('notes')}>
                全部 {notes.length} 篇 ›
              </button>
            </div>
            <div className={s.notesRows}>
              {latestNotes.map((n) => (
                <Link key={n.slug} href={`/notes/${n.slug}`} className={s.noteItem}>
                  <span className={s.noteTitle}>{n.title}</span>
                  <time>{String(n.date ?? '').slice(5, 10)}</time>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* 应用图标区（真实可点击打开 iOS 弹窗应用） */}
        <div className={s.appsRow}>
          <button type="button" className={s.appTile} onClick={() => setActiveApp('projects')}>
            <span className={`${s.appIcon} ${s.iconBlue}`}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              </svg>
            </span>
            <span>作品集</span>
          </button>

          <button type="button" className={s.appTile} onClick={() => setActiveApp('notes')}>
            <span className={`${s.appIcon} ${s.iconNotes}`}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </span>
            <span>备忘录</span>
          </button>

          <button type="button" className={s.appTile} onClick={() => setActiveApp('settings')}>
            <span className={`${s.appIcon} ${s.iconGray}`}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </span>
            <span>关于本机</span>
          </button>

          <button type="button" className={s.appTile} onClick={() => setActiveApp('contact')}>
            <span className={`${s.appIcon} ${s.iconGreen}`}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </span>
            <span>联系我</span>
          </button>

          <button type="button" className={s.appTile} onClick={() => setActiveApp('control')}>
            <span className={`${s.appIcon} ${s.iconPurple}`}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
              </svg>
            </span>
            <span>控制中心</span>
          </button>
        </div>
      </main>

      {/* 底部悬浮 iOS 玻璃 Dock */}
      <footer className={s.dockWrap}>
        <nav className={s.dock} aria-label="iOS 快捷程序坞">
          <Link href="/" className={s.dockIconBtn} title="默认首页">
            <img src="/images/brand-icon.png" alt="首页" width={36} height={36} />
          </Link>
          <button type="button" className={`${s.dockIconBtn} ${s.iconBlue}`} onClick={() => setActiveApp('projects')} title="作品集">
            作品
          </button>
          <button type="button" className={`${s.dockIconBtn} ${s.iconNotes}`} onClick={() => setActiveApp('notes')} title="备忘录">
            笔记
          </button>
          <button type="button" className={`${s.dockIconBtn} ${s.iconGreen}`} onClick={() => setActiveApp('contact')} title="联系我">
            联系
          </button>
          <Link href="/apple" className={`${s.dockIconBtn} ${s.iconDark}`} title="切换 Apple 官网风">
            官网
          </Link>
        </nav>
      </footer>

      {/* iOS 原生弹层（Sheet Modal） */}
      {activeApp && (
        <div className={s.sheetBackdrop} onClick={() => setActiveApp(null)} role="dialog" aria-modal="true">
          <div className={s.sheet} onClick={(e) => e.stopPropagation()}>
            <div className={s.grabber} aria-hidden="true" />
            <div className={s.sheetHeader}>
              <h3>
                {activeApp === 'projects' && '作品集'}
                {activeApp === 'notes' && '备忘录'}
                {activeApp === 'settings' && '关于本机'}
                {activeApp === 'contact' && '联系人名片'}
                {activeApp === 'control' && '控制中心'}
              </h3>
              <button type="button" className={s.doneBtn} onClick={() => setActiveApp(null)}>
                完成
              </button>
            </div>

            <div className={s.sheetBody}>
              {activeApp === 'projects' && (
                <div className={s.iosGroup}>
                  {projects.map((p) => (
                    <Link key={p.slug} href={`/projects/${p.slug}`} className={s.iosRowLink}>
                      <div>
                        <strong>{p.name}</strong>
                        <p>{p.tagline}</p>
                      </div>
                      <span className={s.chevron}>›</span>
                    </Link>
                  ))}
                </div>
              )}

              {activeApp === 'notes' && (
                <div className={s.iosGroup}>
                  {notes.map((n) => (
                    <Link key={n.slug} href={`/notes/${n.slug}`} className={s.iosRowLink}>
                      <div>
                        <strong>{n.title}</strong>
                        <p>{String(n.date ?? '').slice(0, 10)} · {n.readingTime} 分钟阅读</p>
                      </div>
                      <span className={s.chevron}>›</span>
                    </Link>
                  ))}
                </div>
              )}

              {activeApp === 'settings' && (
                <div className={s.iosGroup}>
                  <div className={s.iosKv}><span>名称</span><strong>颢华科技</strong></div>
                  <div className={s.iosKv}><span>开发者</span><strong>{author?.name || 'FHH'}</strong></div>
                  <div className={s.iosKv}><span>角色</span><strong>{author?.role || '全栈工程师 / AI 工程实践'}</strong></div>
                  <div className={s.iosKv}><span>核心技术栈</span><strong>Java / Vue / React / AI Agent</strong></div>
                  <div className={s.iosKv}><span>已发布内容</span><strong>{projects.length} 项目 · {notes.length} 笔记</strong></div>
                </div>
              )}

              {activeApp === 'contact' && (
                <div className={s.contactBox}>
                  <a href="tel:13425755092" className={s.callBtn}>
                    拨打电话 · 134 2575 5092
                  </a>
                  <img src="/images/wechat-qr.png" alt="微信二维码" className={s.qrImg} />
                  <p>微信扫一扫 · 欢迎技术交流与面试沟通</p>
                </div>
              )}

              {activeApp === 'control' && (
                <div className={s.ccBody}>
                  <p className={s.ccLabel}>切换桌面壁纸风格</p>
                  <div className={s.wpPicker}>
                    {WALLPAPERS.map((wp) => (
                      <button
                        key={wp.id}
                        type="button"
                        className={`${s.wpBtn} ${wallpaper === wp.id ? s.wpBtnActive : ''}`}
                        onClick={() => setWallpaper(wp.id)}
                      >
                        {wp.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
