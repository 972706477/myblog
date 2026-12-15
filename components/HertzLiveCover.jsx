'use client'

import {useEffect, useMemo, useRef, useState} from 'react'
import s from './HertzLiveCover.module.css'

const COLS = 6
const ROWS = 4

// 确定性生成 24 颗电芯的仿真检测基线数据（避免 SSR/CSR hydration 不一致）
const CELLS = Array.from({length: COLS * ROWS}, (_, idx) => {
  const col = (idx % COLS) + 1
  const row = Math.floor(idx / COLS) + 1
  const seed = ((idx * 17 + 7) % 13) / 13
  return {
    id: `C${col}-R${row}`,
    col,
    row,
    soh: Number((97.8 + seed * 1.8).toFixed(1)),
    voltage: Number((3.71 + seed * 0.06).toFixed(3)),
    temp: Number((23.8 + seed * 2.1).toFixed(1)),
    impedance: Number((13.4 + (1 - seed) * 1.9).toFixed(1)),
    freq: 1.4 + seed * 0.8,
    phase: idx * 0.45,
  }
})

/**
 * 赫兹电池检测系统 · 实时动态交互封面
 * - 左侧 6×4 精密电芯矩阵 + 激光扫描列 + 鼠标悬停单芯锁定检测
 * - 右侧 60fps Retina Canvas 阻抗示波器 + 电池数字护照实时遥测读数
 */
export default function HertzLiveCover({variant = 'featured'}) {
  const canvasRef = useRef(null)
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const [scanCol, setScanCol] = useState(1)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // 自动循环激光扫描列（悬停单芯时暂停自动扫描）
  useEffect(() => {
    if (reduced || hoveredIdx !== null) return
    const timer = window.setInterval(() => {
      setScanCol((prev) => (prev >= COLS ? 1 : prev + 1))
    }, 1150)
    return () => window.clearInterval(timer)
  }, [reduced, hoveredIdx])

  const activeCell = useMemo(() => {
    if (hoveredIdx !== null) return CELLS[hoveredIdx]
    const autoIdx = (scanCol - 1) + COLS // 默认取第 2 行对应扫描列
    return CELLS[autoIdx] ?? CELLS[0]
  }, [hoveredIdx, scanCol])

  const activeCellRef = useRef(activeCell)
  activeCellRef.current = activeCell

  // 60fps Retina Canvas 实时阻抗/电压波形示波器
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let t = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const draw = () => {
      const rect = canvas.getBoundingClientRect()
      const w = rect.width
      const h = rect.height
      if (w > 0 && h > 0) {
        const cell = activeCellRef.current
        ctx.clearRect(0, 0, w, h)

        // 细密示波器标尺网格
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.09)'
        ctx.lineWidth = 1
        for (let i = 1; i < 4; i++) {
          const y = Math.round((h / 4) * i) + 0.5
          ctx.beginPath()
          ctx.moveTo(0, y)
          ctx.lineTo(w, y)
          ctx.stroke()
        }
        for (let i = 1; i < 6; i++) {
          const x = Math.round((w / 6) * i) + 0.5
          ctx.beginPath()
          ctx.moveTo(x, 0)
          ctx.lineTo(x, h)
          ctx.stroke()
        }

        const midY = h * 0.54
        const amp1 = h * 0.24
        const amp2 = h * 0.14

        // 次通道：极光紫热平衡基线波形
        ctx.beginPath()
        for (let x = 0; x <= w; x += 2) {
          const nx = x / w
          const y =
            midY +
            Math.sin(nx * Math.PI * 3.2 - t * 0.85 + cell.phase) * amp2 +
            Math.cos(nx * Math.PI * 1.6 + t * 0.4) * (amp2 * 0.35)
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.55)'
        ctx.lineWidth = 1.4
        ctx.stroke()

        // 主通道：冷青电芯阻抗实时波形 + 柔和底部渐变填充
        ctx.beginPath()
        let peakX = w * 0.72
        let peakY = midY
        for (let x = 0; x <= w; x += 2) {
          const nx = x / w
          const y =
            midY -
            Math.sin(nx * Math.PI * 2.6 * cell.freq - t * 1.4 + cell.phase) * amp1 * 0.72 -
            Math.sin(nx * Math.PI * 5.2 - t * 2.1) * (amp1 * 0.24)
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
          if (Math.abs(x - w * 0.72) < 2) {
            peakX = x
            peakY = y
          }
        }

        const strokeGrad = ctx.createLinearGradient(0, 0, w, 0)
        strokeGrad.addColorStop(0, '#0284c7')
        strokeGrad.addColorStop(0.55, '#38bdf8')
        strokeGrad.addColorStop(1, '#bae6fd')
        ctx.strokeStyle = strokeGrad
        ctx.lineWidth = 2.2
        ctx.stroke()

        // 填充面积
        ctx.lineTo(w, h)
        ctx.lineTo(0, h)
        ctx.closePath()
        const areaGrad = ctx.createLinearGradient(0, 0, 0, h)
        areaGrad.addColorStop(0, 'rgba(56, 189, 248, 0.22)')
        areaGrad.addColorStop(1, 'rgba(56, 189, 248, 0)')
        ctx.fillStyle = areaGrad
        ctx.fill()

        // 采样锚点与垂线
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)'
        ctx.lineWidth = 1
        ctx.setLineDash([3, 3])
        ctx.beginPath()
        ctx.moveTo(peakX, peakY)
        ctx.lineTo(peakX, h)
        ctx.stroke()
        ctx.setLineDash([])

        ctx.beginPath()
        ctx.arc(peakX, peakY, 3.5, 0, Math.PI * 2)
        ctx.fillStyle = '#f0f9ff'
        ctx.fill()
        ctx.strokeStyle = '#38bdf8'
        ctx.lineWidth = 1.8
        ctx.stroke()
      }

      if (!reduced) {
        t += 0.032
        rafId = requestAnimationFrame(draw)
      }
    }

    draw()
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      ro.disconnect()
    }
  }, [reduced])

  return (
    <div
      className={`${s.root} ${variant === 'detail' ? s.detail : ''}`}
      onPointerLeave={() => setHoveredIdx(null)}
    >
      {/* 左侧：6×4 精密电芯阵列 + 实时激光扫描 */}
      <div className={s.matrixPanel}>
        <div className={s.panelHead}>
          <span className={s.panelTitle}>PACK ARRAY · 24 CELLS</span>
          <span className={s.panelHint}>
            {hoveredIdx !== null ? `LOCKED ${activeCell.id}` : `SCAN COL-0${scanCol}`}
          </span>
        </div>

        <div className={s.matrixWrap}>
          {/* 激光扫描光带 */}
          {!reduced && hoveredIdx === null && (
            <span
              className={s.scanBeam}
              style={{'--col': scanCol - 1}}
              aria-hidden="true"
            />
          )}

          <div className={s.cellGrid}>
            {CELLS.map((cell, idx) => {
              const isSelected = activeCell.id === cell.id
              const isInScan = hoveredIdx === null && cell.col === scanCol
              return (
                <div
                  key={cell.id}
                  className={`${s.cell} ${isSelected ? s.cellActive : ''} ${isInScan ? s.cellScan : ''}`}
                  onPointerEnter={() => setHoveredIdx(idx)}
                >
                  <span className={s.cellId}>{cell.id}</span>
                  <span className={s.cellBar}>
                    <span
                      className={s.cellBarFill}
                      style={{width: `${Math.round((cell.soh - 95) * 20)}%`}}
                    />
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* 右侧：60fps 阻抗示波器 + 数字电池护照 HUD */}
      <div className={s.hudPanel}>
        <div className={s.hudHead}>
          <span className={s.liveBadge}>
            <span className={s.liveDot} aria-hidden="true" />
            <span>HERTZ BMS</span>
          </span>
          <span className={s.cellBadge}>{activeCell.id}</span>
        </div>

        <div className={s.scopeBox}>
          <canvas ref={canvasRef} className={s.scopeCanvas} aria-hidden="true" />
        </div>

        <div className={s.hudFoot}>
          <div className={s.metricsGrid}>
            <div className={s.metric}>
              <span>SOH</span>
              <strong>{activeCell.soh}%</strong>
            </div>
            <div className={s.metric}>
              <span>VOLT</span>
              <strong>{activeCell.voltage}V</strong>
            </div>
            <div className={s.metric}>
              <span>TEMP</span>
              <strong>{activeCell.temp}°C</strong>
            </div>
            <div className={s.metric}>
              <span>ESR</span>
              <strong>{activeCell.impedance}mΩ</strong>
            </div>
          </div>

          <div className={s.qrBadge} aria-hidden="true">
            <svg viewBox="0 0 36 36" width="36" height="36" fill="none">
              <rect x="2" y="2" width="10" height="10" rx="2" stroke="#7dd3fc" strokeWidth="2" />
              <rect x="5" y="5" width="4" height="4" rx="0.8" fill="#38bdf8" />
              <rect x="24" y="2" width="10" height="10" rx="2" stroke="#7dd3fc" strokeWidth="2" />
              <rect x="27" y="5" width="4" height="4" rx="0.8" fill="#38bdf8" />
              <rect x="2" y="24" width="10" height="10" rx="2" stroke="#7dd3fc" strokeWidth="2" />
              <rect x="5" y="27" width="4" height="4" rx="0.8" fill="#38bdf8" />
              <rect x="16" y="4" width="4" height="4" rx="0.8" fill="#38bdf8" />
              <rect x="15" y="15" width="6" height="6" rx="1.2" fill="#7dd3fc" />
              <rect x="24" y="16" width="4" height="4" rx="0.8" fill="#818cf8" />
              <rect x="30" y="16" width="4" height="8" rx="0.8" fill="#38bdf8" />
              <rect x="16" y="25" width="5" height="4" rx="0.8" fill="#38bdf8" />
              <rect x="24" y="24" width="4" height="4" rx="0.8" fill="#7dd3fc" />
              <rect x="24" y="30" width="10" height="4" rx="0.8" fill="#38bdf8" />
              <rect x="16" y="31" width="5" height="3" rx="0.8" fill="#818cf8" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
