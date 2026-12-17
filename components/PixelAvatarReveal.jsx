'use client'

import {useEffect, useRef} from 'react'

const ASCII_CHARS = ['.', ':', '-', '+', '*', 'x', 'X']

// 与组件同源的深海科技青蓝色阶（暗部 -> 中间调 -> 高光）
const DUOTONE_STOPS = [
  [0.0, [9, 28, 58]],      // #091c3a 深蓝暗部（墨镜/衣领）
  [0.28, [26, 68, 128]],   // #1a4480 暗调蓝（发丝阴影）
  [0.55, [64, 148, 238]],  // #4094ee 科技电光蓝（面部轮廓）
  [0.8, [142, 218, 252]],  // #8edafc 冰青蓝（肤色亮部）
  [1.0, [236, 249, 255]],  // #ecf9ff 冰白高光
]

function mapDuotone(norm) {
  const t = Math.max(0, Math.min(1, norm))
  for (let i = 0; i < DUOTONE_STOPS.length - 1; i++) {
    const [t0, c0] = DUOTONE_STOPS[i]
    const [t1, c1] = DUOTONE_STOPS[i + 1]
    if (t <= t1) {
      const k = (t - t0) / (t1 - t0)
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * k),
        Math.round(c0[1] + (c1[1] - c0[1]) * k),
        Math.round(c0[2] + (c1[2] - c0[2]) * k),
      ]
    }
  }
  return DUOTONE_STOPS[DUOTONE_STOPS.length - 1][1]
}

/**
 * 头像框全息青蓝像素划痕显影 Canvas：
 * - 平时：深蓝科技暗纹 + 居中首字母 F + 周期性斜向暗流光（引诱划过）
 * - 划过：细腻的 2px 全息青蓝像素头像，轮廓五官清晰可辨，约 3 秒自然消散
 * - 点击：触发扫描波纹扫过整张头像
 */
export default function PixelAvatarReveal({
  src = '/images/author-avatar.jpg',
  fallbackLetter = 'F',
  cellSize = 2,
  brushRadius = 26,
}) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', {alpha: false})
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let disposed = false
    let rafId = 0
    let width = 0
    let height = 0
    let cols = 0
    let rows = 0

    let avatarR = new Uint8Array(0)
    let avatarG = new Uint8Array(0)
    let avatarB = new Uint8Array(0)
    let hasAvatar = false
    // 留影上限 1.15 + 衰减 0.0062/frame ≈ 3 秒，刚好能扫出全貌又干净利落
    let heat = new Float32Array(0)
    let seed = new Float32Array(0)

    const rings = []
    let prevPointer = null
    let avatarImg = null
    let time = 0

    const sampleAvatar = () => {
      if (!cols || !rows || !avatarImg || !avatarImg.naturalWidth || !avatarImg.naturalHeight) return
      const total = cols * rows
      avatarR = new Uint8Array(total)
      avatarG = new Uint8Array(total)
      avatarB = new Uint8Array(total)

      const off = document.createElement('canvas')
      off.width = cols
      off.height = rows
      const octx = off.getContext('2d')
      if (!octx) return

      const imgAspect = avatarImg.naturalWidth / avatarImg.naturalHeight
      const targetAspect = cols / rows
      let sx = 0
      let sy = 0
      let sw = avatarImg.naturalWidth
      let sh = avatarImg.naturalHeight

      if (imgAspect > targetAspect) {
        sw = avatarImg.naturalHeight * targetAspect
        sx = (avatarImg.naturalWidth - sw) * 0.5
      } else {
        sh = avatarImg.naturalWidth / targetAspect
        sy = Math.max(0, (avatarImg.naturalHeight - sh) * 0.28)
      }

      octx.drawImage(avatarImg, sx, sy, sw, sh, 0, 0, cols, rows)
      const data = octx.getImageData(0, 0, cols, rows).data

      for (let i = 0; i < total; i++) {
        const p = i * 4
        const lum = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255
        // 轻微提升对比度让墨镜、眉眼和五官轮廓清晰锐利，同时保留细腻灰阶层次
        const contrasted = Math.max(0, Math.min(1, (lum - 0.5) * 1.18 + 0.5))
        const [r, g, b] = mapDuotone(contrasted)
        avatarR[i] = r
        avatarG[i] = g
        avatarB[i] = b
      }
      hasAvatar = true
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const nextCols = Math.max(1, Math.ceil(width / cellSize))
      const nextRows = Math.max(1, Math.ceil(height / cellSize))
      if (nextCols !== cols || nextRows !== rows) {
        cols = nextCols
        rows = nextRows
        const total = cols * rows
        heat = new Float32Array(total)
        seed = new Float32Array(total)
        for (let i = 0; i < total; i++) {
          seed[i] = Math.random()
        }
        sampleAvatar()
      }
    }

    const paintBrush = (x, y, strength = 1) => {
      const rCells = Math.ceil(brushRadius / cellSize)
      const cx = Math.floor(x / cellSize)
      const cy = Math.floor(y / cellSize)
      const minC = Math.max(0, cx - rCells)
      const maxC = Math.min(cols - 1, cx + rCells)
      const minR = Math.max(0, cy - rCells)
      const maxR = Math.min(rows - 1, cy + rCells)

      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          const px = (c + 0.5) * cellSize
          const py = (r + 0.5) * cellSize
          const dist = Math.hypot(px - x, py - y)
          if (dist > brushRadius) continue
          const i = r * cols + c
          const norm = dist / brushRadius
          const jitter = (seed[i] - 0.5) * 0.28
          const falloff = Math.max(0, 1 - (norm + jitter) * (norm + jitter))
          const value = Math.min(1.18, falloff * 1.38 * strength)
          if (value > heat[i]) heat[i] = value
        }
      }
    }

    const paintStroke = (x, y) => {
      if (!prevPointer) {
        paintBrush(x, y)
        prevPointer = {x, y}
        return
      }
      const dx = x - prevPointer.x
      const dy = y - prevPointer.y
      const dist = Math.hypot(dx, dy)
      const steps = Math.max(1, Math.ceil(dist / 3))
      for (let s = 1; s <= steps; s++) {
        const t = s / steps
        paintBrush(prevPointer.x + dx * t, prevPointer.y + dy * t)
      }
      prevPointer = {x, y}
    }

    const getLocalPos = (e) => {
      const rect = canvas.getBoundingClientRect()
      return {x: e.clientX - rect.left, y: e.clientY - rect.top}
    }

    const onPointerMove = (e) => {
      const {x, y} = getLocalPos(e)
      paintStroke(x, y)
    }

    const onPointerDown = (e) => {
      const {x, y} = getLocalPos(e)
      prevPointer = {x, y}
      paintBrush(x, y, 1.15)
      if (!reduced) {
        rings.push({x, y, radius: 6, maxRadius: Math.hypot(width, height) * 0.98})
      }
    }

    const onPointerLeave = () => {
      prevPointer = null
    }

    const draw = () => {
      if (disposed) return

      if (width > 0 && height > 0) {
        ctx.fillStyle = '#071a35'
        ctx.fillRect(0, 0, width, height)

        for (let k = rings.length - 1; k >= 0; k--) {
          const ring = rings[k]
          ring.radius += 4.2
          if (ring.radius > ring.maxRadius) {
            rings.splice(k, 1)
          }
        }

        const total = cols * rows
        let sumVisible = 0

        // 暗暗的斜向流光扫描（每 ~4.8 秒轻扫一次，引诱用户去划）
        const sweepCycle = (time * 0.21) % 1
        const sweepPos = sweepCycle < 0.45 ? -0.35 + (sweepCycle / 0.45) * 2.7 : -99

        for (let r = 0; r < rows; r++) {
          const py = r * cellSize
          const cy = py + cellSize * 0.5
          const nr = r / Math.max(1, rows)

          for (let c = 0; c < cols; c++) {
            const i = r * cols + c
            const px = c * cellSize
            const cx = px + cellSize * 0.5
            const nc = c / Math.max(1, cols)

            if (!reduced && rings.length > 0) {
              for (let k = 0; k < rings.length; k++) {
                const ring = rings[k]
                const d = Math.abs(Math.hypot(cx - ring.x, cy - ring.y) - ring.radius)
                if (d < 16) {
                  const boost = (1 - d / 16) * (1 - ring.radius / ring.maxRadius) * 1.15
                  if (boost > heat[i]) heat[i] = Math.min(1.18, boost)
                }
              }
            }

            // 适中衰减（约 3 秒自然消散）
            if (!reduced && heat[i] > 0) {
              heat[i] = Math.max(0, heat[i] - 0.0062)
            }

            const diagDist = Math.abs(nc + nr * 0.85 - sweepPos)
            const shimmer = !reduced && diagDist < 0.22 ? Math.pow(1 - diagDist / 0.22, 2) : 0

            const h = reduced && hasAvatar ? 1 : Math.min(1, heat[i])
            sumVisible += h

            if (h > 0.02 && hasAvatar) {
              const reveal = Math.min(1, h * 1.08)
              const cr = Math.round(7 + (avatarR[i] - 7) * reveal)
              const cg = Math.round(26 + (avatarG[i] - 26) * reveal)
              const cb = Math.round(53 + (avatarB[i] - 53) * reveal)
              ctx.fillStyle = `rgb(${cr},${cg},${cb})`
              // 保留极轻微像素纹理感（偶数行微暗极细扫线），同时保证五官清晰不糊
              ctx.fillRect(px, py, cellSize, cellSize)
            } else if (shimmer > 0.04 && hasAvatar) {
              const hint = shimmer * 0.24
              const cr = Math.round(7 + (avatarR[i] - 7) * hint + shimmer * 12)
              const cg = Math.round(26 + (avatarG[i] - 26) * hint + shimmer * 28)
              const cb = Math.round(53 + (avatarB[i] - 53) * hint + shimmer * 48)
              ctx.fillStyle = `rgb(${Math.min(255, cr)},${Math.min(255, cg)},${Math.min(255, cb)})`
              ctx.fillRect(px, py, cellSize, cellSize)
            }
          }
        }

        // 未划过的背景叠加稀疏的青蓝科技 ASCII 暗纹（步进 4 格，视觉清爽不杂乱）
        ctx.font = '7px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        for (let r = 1; r < rows; r += 4) {
          for (let c = 1; c < cols; c += 4) {
            const i = r * cols + c
            if (heat[i] > 0.12) continue
            const wave =
              Math.sin(c * 0.16 + time * 1.0 + seed[i] * 2.5) *
              Math.cos(r * 0.16 - time * 0.65)
            if (wave > 0.22) {
              const ambient = (wave - 0.22) * 0.45
              const charIdx = Math.min(ASCII_CHARS.length - 1, Math.floor(ambient * 12))
              ctx.fillStyle = `rgba(110, 185, 255, ${ambient.toFixed(3)})`
              ctx.fillText(ASCII_CHARS[charIdx], c * cellSize + cellSize, r * cellSize + cellSize)
            }
          }
        }

        // 极淡像素点阵网格质感覆盖在显影区域上，保留像素风又不损五官清晰度
        const avgVisible = total > 0 ? sumVisible / total : 0
        if (avgVisible > 0.04) {
          ctx.fillStyle = `rgba(7, 26, 53, ${(Math.min(0.16, avgVisible * 0.22)).toFixed(3)})`
          for (let y = 0; y < height; y += cellSize * 2) {
            ctx.fillRect(0, y, width, 0.7)
          }
        }

        // 未扫过时在中央柔和显示首字母，扫出头像时自动淡出
        const letterAlpha = Math.max(0, 0.86 - avgVisible * 3.0)
        if (letterAlpha > 0.02 && fallbackLetter) {
          ctx.save()
          ctx.font = `700 ${Math.round(Math.min(width, height) * 0.38)}px -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif`
          ctx.fillStyle = `rgba(190, 232, 255, ${letterAlpha.toFixed(3)})`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(fallbackLetter, width * 0.5, height * 0.52)
          ctx.restore()
        }
      }

      if (!reduced) {
        time += 0.028
        rafId = requestAnimationFrame(draw)
      }
    }

    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      if (disposed) return
      avatarImg = img
      sampleAvatar()
      if (reduced) draw()
    }
    img.src = src

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    canvas.addEventListener('pointermove', onPointerMove, {passive: true})
    canvas.addEventListener('pointerdown', onPointerDown, {passive: true})
    canvas.addEventListener('pointerleave', onPointerLeave, {passive: true})
    canvas.addEventListener('pointercancel', onPointerLeave, {passive: true})

    rafId = requestAnimationFrame(draw)

    return () => {
      disposed = true
      if (rafId) cancelAnimationFrame(rafId)
      ro.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('pointercancel', onPointerLeave)
    }
  }, [src, fallbackLetter, cellSize, brushRadius])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        touchAction: 'none',
        cursor: 'crosshair',
      }}
    />
  )
}
