'use client'

import {useEffect, useRef} from 'react'

const ASCII_CHARS = ['.', ':', '-', '+', '*', 'x', 'X']

/**
 * 头像框像素划痕显影 Canvas：
 * - 默认呈现深蓝科技暗纹 + 居中首字母微光
 * - 鼠标 / 手指滑过时，在划痕处显露彩色像素化的真实头像
 * - 点击触发扩散扫描波纹扫过整张像素头像
 */
export default function PixelAvatarReveal({
  src = '/images/author-avatar.jpg',
  fallbackLetter = 'F',
  cellSize = 4,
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
        avatarR[i] = data[p]
        avatarG[i] = data[p + 1]
        avatarB[i] = data[p + 2]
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
          const jitter = (seed[i] - 0.5) * 0.36
          const falloff = Math.max(0, 1 - (norm + jitter) * (norm + jitter))
          const value = Math.min(1, falloff * 1.3 * strength)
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
      const steps = Math.max(1, Math.ceil(dist / Math.max(2, cellSize * 0.7)))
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
      paintBrush(x, y, 1.2)
      if (!reduced) {
        rings.push({x, y, radius: 6, maxRadius: Math.hypot(width, height) * 0.95})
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
          ring.radius += 3.8
          if (ring.radius > ring.maxRadius) {
            rings.splice(k, 1)
          }
        }

        const blockSize = Math.max(1, cellSize - 1)
        const total = cols * rows
        let sumHeat = 0

        ctx.font = `${Math.max(6, cellSize + 2)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'

        for (let r = 0; r < rows; r++) {
          const py = r * cellSize
          const cy = py + cellSize * 0.5

          for (let c = 0; c < cols; c++) {
            const i = r * cols + c
            const px = c * cellSize
            const cx = px + cellSize * 0.5

            if (!reduced && rings.length > 0) {
              for (let k = 0; k < rings.length; k++) {
                const ring = rings[k]
                const d = Math.abs(Math.hypot(cx - ring.x, cy - ring.y) - ring.radius)
                if (d < 16) {
                  const boost = (1 - d / 16) * (1 - ring.radius / ring.maxRadius) * 1.05
                  if (boost > heat[i]) heat[i] = Math.min(1, boost)
                }
              }
            }

            if (!reduced && heat[i] > 0) {
              heat[i] = Math.max(0, heat[i] - 0.009)
            }

            const h = reduced && hasAvatar ? 1 : heat[i]
            sumHeat += h

            if (h > 0.02 && hasAvatar) {
              const reveal = Math.min(1, h * 1.18)
              const glowEdge = h > 0.22 && h < 0.7 ? (1 - Math.abs(h - 0.46) / 0.24) * 0.24 : 0
              const cr = Math.round(7 + (avatarR[i] - 7) * reveal + 56 * glowEdge)
              const cg = Math.round(26 + (avatarG[i] - 26) * reveal + 165 * glowEdge)
              const cb = Math.round(53 + (avatarB[i] - 53) * reveal + 255 * glowEdge)
              ctx.fillStyle = `rgb(${Math.min(255, cr)},${Math.min(255, cg)},${Math.min(255, cb)})`
              ctx.fillRect(px, py, blockSize, blockSize)
            } else if ((r + c) % 2 === 0) {
              const wave =
                Math.sin(c * 0.28 + time * 1.1 + seed[i] * 2.5) *
                Math.cos(r * 0.28 - time * 0.7)
              if (wave > 0.22) {
                const ambient = (wave - 0.22) * 0.45
                const charIdx = Math.min(ASCII_CHARS.length - 1, Math.floor(ambient * 12))
                ctx.fillStyle = `rgba(96, 176, 255, ${ambient.toFixed(3)})`
                ctx.fillText(ASCII_CHARS[charIdx], cx, cy + 0.5)
              }
            }
          }
        }

        // 未扫过时在中央柔和显示首字母，扫出头像时自动淡出
        const avgHeat = total > 0 ? sumHeat / total : 0
        const letterAlpha = Math.max(0, 0.85 - avgHeat * 2.6)
        if (letterAlpha > 0.02 && fallbackLetter) {
          ctx.save()
          ctx.font = `700 ${Math.round(Math.min(width, height) * 0.38)}px -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif`
          ctx.fillStyle = `rgba(182, 232, 255, ${letterAlpha.toFixed(3)})`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(fallbackLetter, width * 0.5, height * 0.52)
          ctx.restore()
        }
      }

      if (!reduced) {
        time += 0.03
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
