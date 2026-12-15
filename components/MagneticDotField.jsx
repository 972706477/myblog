'use client'

import {useEffect, useRef} from 'react'
import {useSiteTheme} from '@/app/providers'

/**
 * 全站 60fps 物理磁力点阵背景（Canvas）：
 * - 静止时呈现与 Precision Tech 一致的极简冷青点阵，零光污染
 * - 鼠标移动时周围点阵产生柔和磁吸位移与局部高亮
 * - 点击任意位置向外扩散一圈极轻盈的光学涟漪波纹
 */
export default function MagneticDotField() {
  const canvasRef = useRef(null)
  const {mode} = useSiteTheme()
  const modeRef = useRef(mode)
  modeRef.current = mode

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const spacing = 30
    const influenceRadius = 135

    let width = 0
    let height = 0
    let dots = []
    let ripples = []
    let pointer = {x: -9999, y: -9999, active: false}
    let rafId = 0

    const buildGrid = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      dots = []
      const offsetX = (width % spacing) * 0.5
      const offsetY = (height % spacing) * 0.5
      for (let y = offsetY; y <= height; y += spacing) {
        for (let x = offsetX; x <= width; x += spacing) {
          dots.push({bx: x, by: y, x, y, vx: 0, vy: 0, glow: 0})
        }
      }
    }

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height)
      const isDark = modeRef.current === 'dark'
      ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(2, 132, 199, 0.13)'
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i]
        ctx.beginPath()
        ctx.arc(d.bx, d.by, 1.05, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const onPointerMove = (e) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
    }

    const onPointerLeave = () => {
      pointer.active = false
    }

    const onPointerDown = (e) => {
      // 忽略点击按钮/输入框时的干扰，但在页面空白或普通区域扩散轻盈涟漪
      ripples.push({x: e.clientX, y: e.clientY, r: 6, maxR: 260, alpha: 0.75})
      if (ripples.length > 3) ripples.shift()
    }

    const tick = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(tick)
        return
      }

      ctx.clearRect(0, 0, width, height)
      const isDark = modeRef.current === 'dark'
      const baseRgb = isDark ? '56, 189, 248' : '2, 132, 199'
      const baseAlpha = isDark ? 0.14 : 0.13

      // 更新光学涟漪
      for (let rIdx = ripples.length - 1; rIdx >= 0; rIdx--) {
        const rp = ripples[rIdx]
        rp.r += 5.2
        rp.alpha *= 0.955
        if (rp.r >= rp.maxR || rp.alpha < 0.02) {
          ripples.splice(rIdx, 1)
        }
      }

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i]
        let fx = (d.bx - d.x) * 0.11
        let fy = (d.by - d.y) * 0.11
        let targetGlow = 0

        if (pointer.active) {
          const dx = pointer.x - d.bx
          const dy = pointer.y - d.by
          const distSq = dx * dx + dy * dy
          if (distSq < influenceRadius * influenceRadius) {
            const dist = Math.sqrt(distSq) || 1
            const ratio = 1 - dist / influenceRadius
            const pull = ratio * ratio * 7.5
            fx += (dx / dist) * pull * 0.22
            fy += (dy / dist) * pull * 0.22
            targetGlow = Math.max(targetGlow, ratio)
          }
        }

        for (let rIdx = 0; rIdx < ripples.length; rIdx++) {
          const rp = ripples[rIdx]
          const dx = d.bx - rp.x
          const dy = d.by - rp.y
          const dist = Math.sqrt(dx * dx + dy * dy) || 1
          const band = Math.abs(dist - rp.r)
          if (band < 34) {
            const wave = (1 - band / 34) * rp.alpha
            fx += (dx / dist) * wave * 2.2
            fy += (dy / dist) * wave * 2.2
            targetGlow = Math.max(targetGlow, wave * 0.9)
          }
        }

        d.vx = (d.vx + fx) * 0.78
        d.vy = (d.vy + fy) * 0.78
        d.x += d.vx
        d.y += d.vy
        d.glow += (targetGlow - d.glow) * 0.16

        const radius = 1.05 + d.glow * 1.15
        const alpha = baseAlpha + d.glow * (isDark ? 0.56 : 0.42)
        ctx.fillStyle = `rgba(${baseRgb}, ${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(d.x, d.y, radius, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = requestAnimationFrame(tick)
    }

    buildGrid()
    if (reducedMotion) {
      drawStatic()
      const onResizeStatic = () => {
        buildGrid()
        drawStatic()
      }
      window.addEventListener('resize', onResizeStatic)
      return () => window.removeEventListener('resize', onResizeStatic)
    }

    window.addEventListener('resize', buildGrid)
    window.addEventListener('pointermove', onPointerMove, {passive: true})
    window.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('pointerdown', onPointerDown, {passive: true})
    rafId = requestAnimationFrame(tick)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', buildGrid)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  )
}
