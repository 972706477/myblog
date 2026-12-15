'use client'

import {useCallback, useEffect, useRef, useState} from 'react'
import s from './HeroCrystalStage.module.css'

const PARTICLE_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324]

/**
 * 3D 磁吸悬浮全息晶体底座：
 * - 鼠标悬停时触发 3D 陀螺仪透视倾角 + 磁吸位移（rAF 弹簧插值）
 * - 镜面全息高光随指针实时折射
 * - 点击触发全息冲击波 + 极光微粒爆发彩蛋
 */
export default function HeroCrystalStage() {
  const stageRef = useRef(null)
  const cardRef = useRef(null)
  const rafRef = useRef(0)
  const targetRef = useRef({rx: 0, ry: 0, tx: 0, ty: 0, gx: 50, gy: 50, active: 0})
  const currentRef = useRef({rx: 0, ry: 0, tx: 0, ty: 0, gx: 50, gy: 50, active: 0})

  const [bursts, setBursts] = useState([])
  const burstIdRef = useRef(0)

  const animate = useCallback(() => {
    const cur = currentRef.current
    const tgt = targetRef.current
    const ease = 0.12

    cur.rx += (tgt.rx - cur.rx) * ease
    cur.ry += (tgt.ry - cur.ry) * ease
    cur.tx += (tgt.tx - cur.tx) * ease
    cur.ty += (tgt.ty - cur.ty) * ease
    cur.gx += (tgt.gx - cur.gx) * 0.18
    cur.gy += (tgt.gy - cur.gy) * 0.18
    cur.active += (tgt.active - cur.active) * 0.14

    const card = cardRef.current
    if (card) {
      card.style.setProperty('--rx', `${cur.rx.toFixed(2)}deg`)
      card.style.setProperty('--ry', `${cur.ry.toFixed(2)}deg`)
      card.style.setProperty('--tx', `${cur.tx.toFixed(2)}px`)
      card.style.setProperty('--ty', `${cur.ty.toFixed(2)}px`)
      card.style.setProperty('--gx', `${cur.gx.toFixed(1)}%`)
      card.style.setProperty('--gy', `${cur.gy.toFixed(1)}%`)
      card.style.setProperty('--glare', cur.active.toFixed(3))
    }

    const stillMoving =
      Math.abs(tgt.rx - cur.rx) > 0.04 ||
      Math.abs(tgt.ry - cur.ry) > 0.04 ||
      Math.abs(tgt.tx - cur.tx) > 0.04 ||
      Math.abs(tgt.ty - cur.ty) > 0.04 ||
      Math.abs(tgt.active - cur.active) > 0.005

    if (stillMoving) {
      rafRef.current = requestAnimationFrame(animate)
    } else {
      rafRef.current = 0
    }
  }, [])

  const scheduleFrame = useCallback(() => {
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(animate)
    }
  }, [animate])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const handlePointerMove = (e) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const nx = Math.max(-1, Math.min(1, (px - 0.5) * 2))
    const ny = Math.max(-1, Math.min(1, (py - 0.5) * 2))

    targetRef.current = {
      rx: -ny * 20,
      ry: nx * 22,
      tx: nx * 5,
      ty: ny * 5,
      gx: px * 100,
      gy: py * 100,
      active: 1,
    }
    scheduleFrame()
  }

  const handlePointerLeave = () => {
    targetRef.current = {rx: 0, ry: 0, tx: 0, ty: 0, gx: 50, gy: 50, active: 0}
    scheduleFrame()
  }

  const handleClick = () => {
    const id = ++burstIdRef.current
    setBursts((prev) => [...prev.slice(-2), id])
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item !== id))
    }, 760)
  }

  return (
    <div
      ref={stageRef}
      className={s.stage}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-label="颢华科技 3D 晶体徽章，点击触发全息脉冲"
      title="移动鼠标感受 3D 折射 · 点击触发全息脉冲"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleClick()
        }
      }}
    >
      {/* 底部极光氛围光晕 */}
      <span className={s.ambientAura} aria-hidden="true" />

      {/* 3D 透视交互载体 */}
      <div ref={cardRef} className={s.prismCard}>
        {/* 旋转全息流光描边 */}
        <span className={s.holoBorder} aria-hidden="true" />
        {/* 液态磨砂玻璃底座 */}
        <span className={s.glassBody} aria-hidden="true" />
        {/* 微轨道能量环 */}
        <span className={s.orbitRing} aria-hidden="true" />
        {/* 随指针折射的全息高光层 */}
        <span className={s.specularGlare} aria-hidden="true" />
        {/* 前景 Z 轴悬浮 3D 晶体 H */}
        <img
          src="/images/brand-icon.png"
          alt="颢华科技"
          width={62}
          height={62}
          draggable={false}
          className={s.crystalImg}
        />
      </div>

      {/* 点击触发的全息冲击波与微粒爆发 */}
      {bursts.map((id) => (
        <span key={id} className={s.burstLayer} aria-hidden="true">
          <span className={s.shockwave} />
          {PARTICLE_ANGLES.map((deg, idx) => (
            <span
              key={deg}
              className={s.particle}
              style={{
                '--angle': `${deg}deg`,
                '--dist': `${44 + (idx % 3) * 12}px`,
                '--delay': `${(idx % 4) * 20}ms`,
              }}
            />
          ))}
        </span>
      ))}
    </div>
  )
}
