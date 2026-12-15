'use client'

import {useEffect, useMemo, useRef, useState} from 'react'
import Link from 'next/link'
import s from './EndfieldShowcase.module.css'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+<>_'

const CAPABILITIES = [
  {
    code: 'SYS.01',
    name: 'JAVA / SPRING 高并发后端',
    metric: '94%',
    tags: ['分片调度', '批量异步导出', 'JVM 调优', '分布式锁'],
    summary: '面向万级以上批量生成与导出业务，落地异步任务编排、流式写入与断点续传体系。',
  },
  {
    code: 'SYS.02',
    name: 'VUE / REACT / NEXT.JS 全栈界面',
    metric: '92%',
    tags: ['Next.js SSR', 'Canvas 动效', '组件架构', '性能治理'],
    summary: '兼顾工程可维护性与视觉表现力，从后台配置引擎到高交互前台展示端到端交付。',
  },
  {
    code: 'SYS.03',
    name: 'AI AGENT / 大模型工程落地',
    metric: '89%',
    tags: ['多模型切换', 'RAG 检索', 'SSE 流式', 'Prompt 评测'],
    summary: '解决真实业务中的模型切换踩坑、工具调用稳定性与低延迟流式交互体验。',
  },
  {
    code: 'SYS.04',
    name: 'NGINX / MYSQL 线上稳定性',
    metric: '88%',
    tags: ['零停机发版', '大文件代理', '慢查询优化', '可观测性'],
    summary: '深入发版链路、反向代理缓冲与数据库索引优化，专治线上疑难杂症。',
  },
]

const TICKER_ITEMS = [
  'HAOHUA TECH // 颢华科技',
  'FULL-STACK ARCHITECTURE',
  'HERTZ BATTERY PASSPORT SYSTEM',
  'HIGH-CONCURRENCY BATCH PIPELINE',
  'AI AGENT PRODUCTION ENGINEERING',
  'NGINX ZERO-DOWNTIME DEPLOY',
  'REAL-TIME TELEMETRY INTERFACE',
]

function useCipherText(targetText, triggerKey = 0) {
  const [display, setDisplay] = useState(targetText)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(targetText)
      return
    }
    let frame = 0
    const totalFrames = 22
    const timer = window.setInterval(() => {
      frame += 1
      const revealCount = Math.floor((frame / totalFrames) * targetText.length)
      const next = targetText
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || idx < revealCount) return ch
          return GLYPHS[(idx * 7 + frame * 3) % GLYPHS.length]
        })
        .join('')
      setDisplay(next)
      if (frame >= totalFrames) {
        window.clearInterval(timer)
        setDisplay(targetText)
      }
    }, 28)
    return () => window.clearInterval(timer)
  }, [targetText, triggerKey])

  return display
}

/**
 * 全屏无留白 · 鹰角工业机能风交互式工程展厅
 */
export default function EndfieldShowcase({projects = [], notes = [], author}) {
  const heroCanvasRef = useRef(null)
  const [coords, setCoords] = useState({x: 0, y: 0})
  const [clock, setClock] = useState('00:00:00')
  const [cipherKey, setCipherKey] = useState(0)
  const [activeProjIdx, setActiveProjIdx] = useState(0)
  const [activeCapIdx, setActiveCapIdx] = useState(0)
  const [simMode, setSimMode] = useState('async') // 'sync' | 'async'
  const [simThroughput, setSimThroughput] = useState(12480)
  const [simMem, setSimMem] = useState(184)

  const headlineEn = useCipherText('HAOHUA // ENGINEERING TERMINAL', cipherKey)

  const activeProject = projects[activeProjIdx] ?? projects[0] ?? null
  const activeCap = CAPABILITIES[activeCapIdx] ?? CAPABILITIES[0]
  const latestNotes = useMemo(
    () => [...notes].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 5),
    [notes]
  )

  // 实时 UTC+8 精密时钟
  useEffect(() => {
    const updateClock = () => {
      const now = new Date()
      const pad = (n) => String(n).padStart(2, '0')
      setClock(`${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`)
    }
    updateClock()
    const id = window.setInterval(updateClock, 1000)
    return () => window.clearInterval(id)
  }, [])

  // 并发流水线模拟器实时跳动指标
  useEffect(() => {
    const id = window.setInterval(() => {
      if (simMode === 'async') {
        setSimThroughput(11800 + Math.floor(Math.random() * 1400))
        setSimMem(172 + Math.floor(Math.random() * 24))
      } else {
        setSimThroughput(1450 + Math.floor(Math.random() * 480))
        setSimMem(1680 + Math.floor(Math.random() * 340))
      }
    }, 850)
    return () => window.clearInterval(id)
  }, [simMode])

  // 全屏 Hero 60fps 3D 透视战术网格 + 扫描雷达波 + 悬浮节点 Canvas
  useEffect(() => {
    const canvas = heroCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let rafId = 0
    let t = 0
    const mouse = {nx: 0, ny: 0, tx: 0, ty: 0}

    const nodes = Array.from({length: 28}, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41 + 17) % 100) / 100,
      speed: 0.00018 + (i % 5) * 0.00008,
      size: 1.5 + (i % 3) * 0.9,
      accent: i % 4 === 0,
    }))

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const onMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2
      setCoords({x: Math.round(e.clientX), y: Math.round(e.clientY)})
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, {passive: true})

    const render = () => {
      if (w > 0 && h > 0) {
        mouse.nx += (mouse.tx - mouse.nx) * 0.06
        mouse.ny += (mouse.ty - mouse.ny) * 0.06

        ctx.clearRect(0, 0, w, h)

        // 3D 透视地平线战术网格
        const horizonY = h * 0.44 + mouse.ny * 18
        const vanishX = w * 0.52 + mouse.nx * 55

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)'
        ctx.lineWidth = 1
        const cols = 18
        for (let i = -cols; i <= cols; i++) {
          const bottomX = vanishX + i * (w / 9)
          ctx.beginPath()
          ctx.moveTo(vanishX + i * 26, horizonY)
          ctx.lineTo(bottomX, h + 20)
          ctx.stroke()
        }

        // 向前推进的透视横线
        const rows = 11
        const flow = (t * 0.35) % 1
        for (let r = 0; r < rows; r++) {
          const p = (r + flow) / rows
          const y = horizonY + Math.pow(p, 1.85) * (h - horizonY + 20)
          const alpha = 0.04 + p * 0.18
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`
          ctx.beginPath()
          ctx.moveTo(0, y)
          ctx.lineTo(w, y)
          ctx.stroke()
        }

        // 顶部雷达扫描光束（鹰角终末地电光黄 + 冷青双轨）
        const scanX = ((t * 140) % (w + 360)) - 180
        const scanGrad = ctx.createLinearGradient(scanX - 140, 0, scanX + 4, 0)
        scanGrad.addColorStop(0, 'rgba(255, 230, 0, 0)')
        scanGrad.addColorStop(0.85, 'rgba(255, 230, 0, 0.06)')
        scanGrad.addColorStop(1, 'rgba(255, 230, 0, 0.42)')
        ctx.fillStyle = scanGrad
        ctx.fillRect(scanX - 140, 0, 144, h)

        // 悬浮遥测节点与连线
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i]
          n.y -= n.speed
          if (n.y < -0.05) n.y = 1.05
          const px = n.x * w + mouse.nx * (n.accent ? 26 : 14)
          const py = n.y * h + mouse.ny * (n.accent ? 18 : 10)

          // 相近节点连线
          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j]
            const qx = m.x * w + mouse.nx * (m.accent ? 26 : 14)
            const qy = m.y * h + mouse.ny * (m.accent ? 18 : 10)
            const dist = Math.hypot(px - qx, py - qy)
            if (dist < 135) {
              ctx.strokeStyle = `rgba(56, 189, 248, ${((1 - dist / 135) * 0.16).toFixed(3)})`
              ctx.beginPath()
              ctx.moveTo(px, py)
              ctx.lineTo(qx, qy)
              ctx.stroke()
            }
          }

          ctx.fillStyle = n.accent ? 'rgba(255, 230, 0, 0.85)' : 'rgba(56, 189, 248, 0.72)'
          ctx.beginPath()
          ctx.arc(px, py, n.size, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      if (!reduced) {
        t += 0.016
        rafId = requestAnimationFrame(render)
      }
    }

    render()
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div className={s.page}>
      {/* 顶部边到边工业状态遥测条 */}
      <div className={s.topTelemetry}>
        <div className={s.teleLeft}>
          <span className={s.hazardChip} aria-hidden="true" />
          <span className={s.teleTag}>SECTOR 01 // FULL-BLEED SHOWCASE</span>
          <span className={s.teleSep}>|</span>
          <span className={s.teleStatus}>
            <span className={s.pulseDot} />
            <span>SYSTEM ONLINE · 60FPS</span>
          </span>
        </div>
        <div className={s.teleRight}>
          <span>PTR X:{String(coords.x).padStart(4, '0')} Y:{String(coords.y).padStart(4, '0')}</span>
          <span className={s.teleSep}>|</span>
          <span>UTC+8 {clock}</span>
        </div>
      </div>

      {/* 全宽无留白 Hero 主战场 */}
      <section className={s.hero}>
        <canvas ref={heroCanvasRef} className={s.heroCanvas} aria-hidden="true" />
        <div className={s.heroScanlines} aria-hidden="true" />

        {/* 四角工业十字准星 */}
        <span className={`${s.crosshair} ${s.chTL}`} aria-hidden="true">+</span>
        <span className={`${s.crosshair} ${s.chTR}`} aria-hidden="true">+</span>
        <span className={`${s.crosshair} ${s.chBL}`} aria-hidden="true">+</span>
        <span className={`${s.crosshair} ${s.chBR}`} aria-hidden="true">+</span>

        <div className={s.heroInner}>
          <div className={s.heroLeft}>
            <div className={s.eyebrowRow}>
              <span className={s.yellowBadge}>ENDFIELD PROTOCOL // 2026</span>
              <span className={s.codeStamp}>OPERATOR: {author?.name || 'FHH'}</span>
            </div>

            <button
              type="button"
              className={s.cipherHeading}
              onClick={() => setCipherKey((k) => k + 1)}
              title="点击重新触发解码动效"
            >
              {headlineEn}
            </button>

            <h1 className={s.heroTitle}>
              把复杂系统，锻造成<span className={s.yellowAccent}>精密终端</span>
            </h1>

            <p className={s.heroDesc}>
              {author?.name || 'FHH'} · 全栈系统架构与 AI Agent 工程实践。聚焦高并发批量任务引擎、零停机发布链路、可视化交互界面与前沿大模型落地。
            </p>

            <div className={s.heroActions}>
              <Link href="/projects" className={s.btnPrimary}>
                <span>ENTER PROJECTS // 进入作品库</span>
                <span>→</span>
              </Link>
              <Link href="/notes" className={s.btnGhost}>
                <span>FIELD LOGS // 技术复盘 ({notes.length})</span>
              </Link>
              <Link href="/" className={s.btnSubtle}>
                <span>返回极简首页</span>
              </Link>
            </div>
          </div>

          {/* 右侧全息晶体核心 + 实时系统铭牌 */}
          <div className={s.heroRight}>
            <div className={s.coreFrame}>
              <div className={s.coreHeader}>
                <span>CORE.ID // HH-01</span>
                <span className={s.coreLive}>ACTIVE</span>
              </div>
              <div className={s.coreStage}>
                <span className={s.coreRingOuter} aria-hidden="true" />
                <span className={s.coreRingInner} aria-hidden="true" />
                <img
                  src="/images/brand-icon.png"
                  alt="颢华科技 3D 晶体"
                  width={124}
                  height={124}
                  className={s.coreLogo}
                />
              </div>
              <div className={s.coreMetrics}>
                <div className={s.coreStat}>
                  <span>DEPLOYED PROJECTS</span>
                  <strong>{String(projects.length).padStart(2, '0')}</strong>
                </div>
                <div className={s.coreStat}>
                  <span>TECH DOSSIERS</span>
                  <strong>{String(notes.length).padStart(2, '0')}</strong>
                </div>
                <div className={s.coreStat}>
                  <span>CORE STACK</span>
                  <strong>FULL</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 全宽边到边动态滚动工业跑马灯 */}
      <div className={s.marqueeBar} aria-hidden="true">
        <div className={s.marqueeTrack}>
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span key={idx} className={s.marqueeItem}>
              <span className={s.marqueeDot} />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 全宽无留白 12 列工业机能指挥网格 */}
      <section className={s.commandGrid}>
        {/* 模块 01：核心项目实战展台 */}
        <div className={`${s.panel} ${s.panelProject}`}>
          <div className={s.panelHead}>
            <div className={s.panelTitleGroup}>
              <span className={s.panelIndex}>01</span>
              <div>
                <h2>DEPLOYED SYSTEMS // 核心项目档案</h2>
                <p>从线上真实业务提炼的代表性系统作品</p>
              </div>
            </div>
            {projects.length > 1 && (
              <div className={s.projTabs}>
                {projects.slice(0, 4).map((p, idx) => (
                  <button
                    key={p.slug}
                    type="button"
                    className={`${s.projTab} ${idx === activeProjIdx ? s.projTabActive : ''}`}
                    onClick={() => setActiveProjIdx(idx)}
                  >
                    PRJ.0{idx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeProject ? (
            <div className={s.projectBody}>
              <div className={s.projectVisual}>
                {activeProject.coverUrl ? (
                  <img src={activeProject.coverUrl} alt={activeProject.name} className={s.projectCover} />
                ) : (
                  <div className={s.projectPlaceholder}>SYSTEM VISUAL // {activeProject.slug}</div>
                )}
                <span className={s.projectScanLine} aria-hidden="true" />
                <span className={s.projectCornerTag}>
                  {activeProject.year || '2026'} · {activeProject.status || '上线运行'}
                </span>
              </div>

              <div className={s.projectInfo}>
                <div className={s.projectMetaRow}>
                  <span className={s.yellowText}>TARGET // {activeProject.slug.toUpperCase()}</span>
                  <div className={s.stackRow}>
                    {(activeProject.stack ?? []).slice(0, 4).map((tech) => (
                      <span key={tech} className={s.techTag}>{tech}</span>
                    ))}
                  </div>
                </div>
                <h3>{activeProject.name}</h3>
                <p>{activeProject.tagline}</p>
                <Link href={`/projects/${activeProject.slug}`} className={s.panelLink}>
                  <span>INSPECT ARCHITECTURE // 查看完整项目剖析</span>
                  <span>↗</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className={s.emptyBox}>暂无已发布项目</div>
          )}
        </div>

        {/* 模块 02：实时可交互并发架构流水线模拟器 */}
        <div className={`${s.panel} ${s.panelSim}`}>
          <div className={s.panelHead}>
            <div className={s.panelTitleGroup}>
              <span className={s.panelIndex}>02</span>
              <div>
                <h2>PIPELINE LAB // 批量导出架构实时演练</h2>
                <p>切换架构模式，直观看见吞吐量与内存占用差异</p>
              </div>
            </div>
            <div className={s.simSwitch}>
              <button
                type="button"
                className={`${s.simBtn} ${simMode === 'async' ? s.simBtnActive : ''}`}
                onClick={() => setSimMode('async')}
              >
                异步分片 + 流式
              </button>
              <button
                type="button"
                className={`${s.simBtn} ${simMode === 'sync' ? s.simBtnWarn : ''}`}
                onClick={() => setSimMode('sync')}
              >
                传统同步阻塞
              </button>
            </div>
          </div>

          <div className={`${s.pipelineStage} ${simMode === 'sync' ? s.pipelineWarn : ''}`}>
            <div className={s.pipeNode}>
              <span className={s.pipeCode}>N.01</span>
              <strong>请求接入</strong>
              <small>10W 批次</small>
            </div>
            <div className={s.pipeTrack}>
              <span className={s.pipePacket} />
              <span className={`${s.pipePacket} ${s.pipePacket2}`} />
            </div>
            <div className={s.pipeNode}>
              <span className={s.pipeCode}>N.02</span>
              <strong>{simMode === 'async' ? '分段分片' : '全量查库'}</strong>
              <small>{simMode === 'async' ? 'Cursor 流式' : '内存堆积'}</small>
            </div>
            <div className={s.pipeTrack}>
              <span className={s.pipePacket} />
              <span className={`${s.pipePacket} ${s.pipePacket2}`} />
            </div>
            <div className={s.pipeNode}>
              <span className={s.pipeCode}>N.03</span>
              <strong>{simMode === 'async' ? '并行合包' : '单线程阻塞'}</strong>
              <small>{simMode === 'async' ? 'Range 续传' : '超时风险'}</small>
            </div>
          </div>

          <div className={s.simMetrics}>
            <div className={s.simMetricCard}>
              <span>THROUGHPUT // 实时吞吐</span>
              <strong className={simMode === 'async' ? s.cyanText : s.warnText}>
                {simThroughput.toLocaleString()} rows/s
              </strong>
            </div>
            <div className={s.simMetricCard}>
              <span>HEAP MEMORY // 峰值内存</span>
              <strong className={simMode === 'async' ? s.yellowText : s.warnText}>
                {simMem} MB {simMode === 'sync' ? '⚠ OOM RISK' : '✓ STABLE'}
              </strong>
            </div>
          </div>
        </div>

        {/* 模块 03：全栈核心能力矩阵（点击切换深度剖析） */}
        <div className={`${s.panel} ${s.panelCap}`}>
          <div className={s.panelHead}>
            <div className={s.panelTitleGroup}>
              <span className={s.panelIndex}>03</span>
              <div>
                <h2>CAPABILITY MATRIX // 技术能力矩阵</h2>
                <p>点击任意模块展开核心工程实践</p>
              </div>
            </div>
          </div>

          <div className={s.capList}>
            {CAPABILITIES.map((cap, idx) => (
              <button
                key={cap.code}
                type="button"
                className={`${s.capRow} ${idx === activeCapIdx ? s.capRowActive : ''}`}
                onClick={() => setActiveCapIdx(idx)}
              >
                <div className={s.capRowTop}>
                  <span className={s.capCode}>{cap.code}</span>
                  <span className={s.capName}>{cap.name}</span>
                  <strong className={s.capMetric}>{cap.metric}</strong>
                </div>
                <div className={s.capBar}>
                  <span className={s.capBarFill} style={{width: cap.metric}} />
                </div>
              </button>
            ))}
          </div>

          <div className={s.capDetail}>
            <div className={s.capDetailTags}>
              {activeCap.tags.map((tag) => (
                <span key={tag} className={s.capTag}>#{tag}</span>
              ))}
            </div>
            <p>{activeCap.summary}</p>
          </div>
        </div>

        {/* 模块 04：实时技术笔记档案流 */}
        <div className={`${s.panel} ${s.panelLogs}`}>
          <div className={s.panelHead}>
            <div className={s.panelTitleGroup}>
              <span className={s.panelIndex}>04</span>
              <div>
                <h2>FIELD LOGS // 一线工程复盘档案</h2>
                <p>实时同步自线上 MySQL 数据库的最新技术笔记</p>
              </div>
            </div>
            <Link href="/notes" className={s.headAllLink}>ALL LOGS →</Link>
          </div>

          <div className={s.logList}>
            {latestNotes.map((n, idx) => (
              <Link key={n.slug} href={`/notes/${n.slug}`} className={s.logRow}>
                <span className={s.logIdx}>LOG.0{idx + 1}</span>
                <div className={s.logMain}>
                  <h3>{n.title}</h3>
                  <p>{n.excerpt}</p>
                </div>
                <div className={s.logRight}>
                  <div className={s.logTags}>
                    {(n.tags ?? []).slice(0, 2).map((tag) => (
                      <span key={tag} className={s.logTag}>#{tag}</span>
                    ))}
                  </div>
                  <time>{String(n.date ?? '').slice(0, 10)}</time>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
