'use client'

import {useEffect, useRef} from 'react'
import {useSiteTheme} from '@/app/providers'

// ============================================================================
// 真 3D 几何建模辅助：生成带真实 3D 厚度与倒角切面的晶体棱柱网格
// ============================================================================
function createExtrudedPoly(points2D, depth, bevel = 0.045, role = 'pillar') {
  const halfD = depth / 2
  const innerD = halfD - bevel
  const n = points2D.length

  // 计算 2D 质心用于向内收缩生成 45° 倒角斜面
  let cx = 0
  let cy = 0
  for (const [x, y] of points2D) {
    cx += x
    cy += y
  }
  cx /= n
  cy /= n

  const inset = (p, amt) => {
    const dx = p[0] - cx
    const dy = p[1] - cy
    const len = Math.hypot(dx, dy) || 1
    return [p[0] - (dx / len) * amt, p[1] - (dy / len) * amt]
  }

  const frontInner = points2D.map((p) => {
    const q = inset(p, bevel * 1.15)
    return [q[0], q[1], halfD]
  })
  const frontOuter = points2D.map((p) => [p[0], p[1], innerD])
  const backOuter = points2D.map((p) => [p[0], p[1], -innerD])
  const backInner = points2D.map((p) => {
    const q = inset(p, bevel * 1.15)
    return [q[0], q[1], -halfD]
  })

  const faces = []

  // 正面主面 & 背面主面
  faces.push({verts: frontInner, role, kind: 'front'})
  faces.push({verts: [...backInner].reverse(), role, kind: 'back'})

  // 四周倒角切面 + 侧面厚度墙
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n
    // 前倒角斜面
    faces.push({
      verts: [frontInner[i], frontOuter[i], frontOuter[next], frontInner[next]],
      role,
      kind: 'bevel',
    })
    // 实体厚度侧壁
    faces.push({
      verts: [frontOuter[i], backOuter[i], backOuter[next], frontOuter[next]],
      role,
      kind: 'side',
    })
    // 后倒角斜面
    faces.push({
      verts: [backOuter[i], backInner[i], backInner[next], backOuter[next]],
      role,
      kind: 'bevel',
    })
  }

  return faces
}

// 构建 3D 四角晶星（八面体星芒）
function createStar3D(ox, oy, oz, rOuter, rInner, depth) {
  const pts = []
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 - Math.PI / 2
    const r = i % 2 === 0 ? rOuter : rInner
    pts.push([ox + Math.cos(ang) * r, oy + Math.sin(ang) * r, oz])
  }
  const frontTip = [ox, oy, oz + depth]
  const backTip = [ox, oy, oz - depth]
  const faces = []
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8
    faces.push({verts: [frontTip, pts[i], pts[next]], role: 'star', kind: 'bevel'})
    faces.push({verts: [backTip, pts[next], pts[i]], role: 'star', kind: 'bevel'})
  }
  return faces
}

// 构建完整的 3D 晶体「H」+ 穿透光刃 + 右上角晶星
function buildCrystalHMesh() {
  const faces = []

  // 左立柱（真实 3D 厚度 0.34，带倒角切面）
  faces.push(
    ...createExtrudedPoly(
      [
        [-0.64, -0.78],
        [-0.3, -0.78],
        [-0.3, 0.78],
        [-0.64, 0.78],
      ],
      0.34,
      0.065,
      'pillar'
    )
  )

  // 右立柱
  faces.push(
    ...createExtrudedPoly(
      [
        [0.3, -0.78],
        [0.64, -0.78],
        [0.64, 0.78],
        [0.3, 0.78],
      ],
      0.34,
      0.065,
      'pillar'
    )
  )

  // 斜切 3D 晶体光刃（更厚、更锐利、略微突出 Z 轴形成真正立体穿透感）
  faces.push(
    ...createExtrudedPoly(
      [
        [-0.86, 0.34],
        [0.86, -0.44],
        [0.68, -0.18],
        [-0.68, 0.48],
      ],
      0.42,
      0.055,
      'blade'
    )
  )

  // 右上角悬浮 3D 四角晶星
  faces.push(...createStar3D(0.84, -0.82, 0.14, 0.18, 0.055, 0.1))

  return faces
}

function rotatePoint([x, y, z], rx, ry) {
  // 绕 Y 轴旋转
  const cy = Math.cos(ry)
  const sy = Math.sin(ry)
  const x1 = x * cy + z * sy
  const z1 = -x * sy + z * cy

  // 绕 X 轴旋转
  const cx = Math.cos(rx)
  const sx = Math.sin(rx)
  const y2 = y * cx - z1 * sx
  const z2 = y * sx + z1 * cx

  return [x1, y2, z2]
}

function sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

function normalize(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / len, v[1] / len, v[2] / len]
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

const MESH = buildCrystalHMesh()

/**
 * 60fps 真 3D 实体晶体 H 渲染器（零外部依赖）：
 * - 真实 3D 顶点、倒角斜边与厚度侧壁，彻底告别“平面卡片倾斜感”
 * - 实时逐面法线计算：双光源 + 蓝青/极光紫玻璃折射 + 镜面高光 + 菲涅尔边缘光
 * - 支持自动优雅 3D 展示旋转、鼠标悬停视差与按住 360° 自由拖动旋转
 */
export default function CrystalH3D({height = 320}) {
  const canvasRef = useRef(null)
  const {mode} = useSiteTheme()
  const modeRef = useRef(mode)
  modeRef.current = mode

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let w = 0
    let h = 0
    let rafId = 0
    let t = 0

    // 3D 旋转状态（支持自动优雅摆动 + 鼠标悬停微调 + 拖动 360° 惯性旋转）
    let rotY = -0.32
    let rotX = 0.16
    let velY = 0
    let velX = 0
    let hoverX = 0
    let hoverY = 0
    let dragging = false
    let lastX = 0
    let lastY = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const onPointerDown = (e) => {
      dragging = true
      lastX = e.clientX
      lastY = e.clientY
      canvas.setPointerCapture?.(e.pointerId)
    }

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      hoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 2
      hoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 2
      if (dragging) {
        const dx = e.clientX - lastX
        const dy = e.clientY - lastY
        velY = dx * 0.012
        velX = -dy * 0.01
        rotY += velY
        rotX = Math.max(-0.9, Math.min(0.9, rotX + velX))
        lastX = e.clientX
        lastY = e.clientY
      }
    }

    const onPointerUp = (e) => {
      dragging = false
      canvas.releasePointerCapture?.(e.pointerId)
    }

    const onPointerLeave = () => {
      hoverX = 0
      hoverY = 0
    }

    resize()
    window.addEventListener('resize', resize)
    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, {passive: true})
    window.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointerleave', onPointerLeave)

    // 双工作室主光源方向
    const light1 = normalize([-0.45, -0.62, 0.85])
    const light2 = normalize([0.75, 0.25, 0.55])
    const viewDir = [0, 0, 1]
    const halfVec1 = normalize([light1[0] + viewDir[0], light1[1] + viewDir[1], light1[2] + viewDir[2]])

    const draw = () => {
      if (w > 0 && h > 0) {
        if (!dragging && !reduced) {
          t += 0.015
          velY *= 0.94
          velX *= 0.94
          rotY += velY
          rotX += velX
          // 优雅的 3D 雕塑自动展示角度 + 鼠标悬停微调
          const targetIdleY = Math.sin(t * 0.55) * 0.42 + hoverX * 0.35
          const targetIdleX = 0.14 + Math.cos(t * 0.42) * 0.12 - hoverY * 0.24
          if (Math.abs(velY) < 0.002) {
            rotY += (targetIdleY - rotY) * 0.035
            rotX += (targetIdleX - rotX) * 0.045
          }
        }

        ctx.clearRect(0, 0, w, h)
        const isDark = modeRef.current === 'dark'
        const cx = w * 0.5
        const cy = h * 0.47 + Math.sin(t * 1.1) * 5
        const scale = Math.min(w, h) * 0.44
        const fov = 4.6

        // 底部柔和环境光影（与雕塑悬浮同步呼吸）
        const shadowScale = 1 - Math.sin(t * 1.1) * 0.08
        const shadowGrad = ctx.createRadialGradient(cx, h * 0.88, 4, cx, h * 0.88, scale * 0.95 * shadowScale)
        if (isDark) {
          shadowGrad.addColorStop(0, 'rgba(56, 189, 248, 0.32)')
          shadowGrad.addColorStop(0.5, 'rgba(0, 113, 227, 0.12)')
          shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
        } else {
          shadowGrad.addColorStop(0, 'rgba(15, 23, 42, 0.18)')
          shadowGrad.addColorStop(0.55, 'rgba(0, 113, 227, 0.08)')
          shadowGrad.addColorStop(1, 'rgba(255, 255, 255, 0)')
        }
        ctx.fillStyle = shadowGrad
        ctx.beginPath()
        ctx.ellipse(cx, h * 0.88, scale * 0.95 * shadowScale, scale * 0.14 * shadowScale, 0, 0, Math.PI * 2)
        ctx.fill()

        // 透视变换所有 3D 面并按深度从远到近排序（先绘背面内折射，再绘正面晶面）
        const projected = []
        for (let i = 0; i < MESH.length; i++) {
          const f = MESH[i]
          const rVerts = f.verts.map((v) => rotatePoint(v, rotX, rotY))
          const e1 = sub(rVerts[1], rVerts[0])
          const e2 = sub(rVerts[2], rVerts[0])
          const normal = normalize(cross(e1, e2))

          let avgZ = 0
          const pts2D = rVerts.map(([x, y, z]) => {
            avgZ += z
            const p = fov / (fov - z)
            return [cx + x * scale * p, cy + y * scale * p]
          })
          avgZ /= rVerts.length

          projected.push({pts2D, normal, avgZ, role: f.role, kind: f.kind})
        }

        projected.sort((a, b) => a.avgZ - b.avgZ)

        // 逐面渲染真 3D 光学玻璃着色
        for (let i = 0; i < projected.length; i++) {
          const {pts2D, normal, role, kind} = projected[i]
          const facing = normal[2] // > 0 为朝向镜头正面，< 0 为内部折射背面
          const nUse = facing >= 0 ? normal : [-normal[0], -normal[1], -normal[2]]

          const diff1 = Math.max(0, dot(nUse, light1))
          const diff2 = Math.max(0, dot(nUse, light2))
          const spec = Math.pow(Math.max(0, dot(nUse, halfVec1)), 28)
          const fresnel = Math.pow(1 - Math.abs(nUse[2]), 2.2)

          // 按角色与角度混合蓝宝石 / 冰青 / 极光紫折射色
          let r = 14
          let g = 78
          let b = 178
          let alpha = facing >= 0 ? 0.84 : 0.32

          if (role === 'blade') {
            r = 56 + diff1 * 125 + diff2 * 60 + spec * 130
            g = 172 + diff1 * 65 + fresnel * 35 + spec * 110
            b = 248 + spec * 40
            alpha = facing >= 0 ? 0.92 : 0.42
          } else if (role === 'star') {
            r = 110 + diff1 * 110 + spec * 120
            g = 210 + diff1 * 45 + spec * 80
            b = 255
            alpha = facing >= 0 ? 0.95 : 0.45
          } else {
            // 晶体立柱：正面深邃蓝宝石，侧壁与倒角折射冷青与极光紫
            const violetMix = Math.max(0, nUse[0]) * 0.7 + fresnel * 0.45
            if (kind === 'side') {
              r = 18 + diff2 * 65 + violetMix * 88 + spec * 120
              g = 86 + diff1 * 115 + fresnel * 45 + spec * 110
              b = 198 + diff1 * 55 + violetMix * 55
            } else if (kind === 'bevel') {
              r = 45 + diff1 * 115 + violetMix * 95 + spec * 155
              g = 152 + diff1 * 88 + fresnel * 42 + spec * 135
              b = 238 + spec * 40
            } else {
              r = (isDark ? 14 : 18) + diff1 * 48 + violetMix * 68 + spec * 135
              g = (isDark ? 72 : 92) + diff1 * 105 + fresnel * 48 + spec * 125
              b = (isDark ? 168 : 196) + diff1 * 68 + spec * 55
            }
          }

          r = Math.min(255, Math.round(r))
          g = Math.min(255, Math.round(g))
          b = Math.min(255, Math.round(b))

          ctx.beginPath()
          ctx.moveTo(pts2D[0][0], pts2D[0][1])
          for (let k = 1; k < pts2D.length; k++) {
            ctx.lineTo(pts2D[k][0], pts2D[k][1])
          }
          ctx.closePath()

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`
          ctx.fill()

          // 锐利光学晶面棱边高光
          const edgeAlpha =
            facing >= 0
              ? Math.min(0.95, 0.28 + fresnel * 0.55 + spec * 0.65)
              : 0.12
          ctx.strokeStyle =
            role === 'blade' || kind === 'bevel'
              ? `rgba(224, 242, 254, ${edgeAlpha.toFixed(3)})`
              : `rgba(125, 211, 252, ${(edgeAlpha * 0.78).toFixed(3)})`
          ctx.lineWidth = kind === 'bevel' || role === 'blade' ? 1.15 : 0.85
          ctx.lineJoin = 'round'
          ctx.stroke()
        }
      }

      if (!reduced) {
        rafId = requestAnimationFrame(draw)
      }
    }

    draw()
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-label="颢华科技 3D 晶体 H 雕塑，支持按住拖动 360 度旋转"
      title="按住拖动可 360° 旋转 3D 晶体"
      style={{
        width: '100%',
        height: `${height}px`,
        display: 'block',
        cursor: 'grab',
        touchAction: 'none',
      }}
    />
  )
}
