'use client'

import {useCallback, useEffect, useRef, useState} from 'react'
import s from './HeroCrystalStage.module.css'

const PARTICLE_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324]

/**
 * 极简无框 3D 磁吸悬浮晶体 H：
 * - 无多余方框与杂乱旋转边，保留通透的 3D 晶体本体
 * - 鼠标悬停触发 rAF 弹簧插值 3D 倾角 + 磁吸位移 + 极光微晕
 * - 点击触发全息冲击波 + 极光微粒爆发彩蛋
 */
export default function HeroCrystalStage() {
  const stageRef = useRef(null)
  const cardRef = useRef(null)
  const rafRef = useRef(0)
  const targetRef = useRef({rx: 0, ry: 0, tx: 0, ty: 0})
  const currentRef = useRef({rx: 0, ry: 0, tx: 0, ty: 0})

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

    const card = cardRef.current
    if (card) {
      card.style.setProperty('--rx', `${cur.rx.toFixed(2)}deg`)
      card.style.setProperty('--ry', `${cur.ry.toFixed(2)}deg`)
      card.style.setProperty('--tx', `${cur.tx.toFixed(2)}px`)
      card.style.setProperty('--ty', `${cur.ty.toFixed(2)}px`)
    }

    const stillMoving =
      Math.abs(tgt.rx - cur.rx) > 0.04 ||
      Math.abs(tgt.ry - cur.ry) > 0.04 ||
      Math.abs(tgt.tx - cur.tx) > 0.04 ||
      Math.abs(tgt.ty - cur.ty) > 0.04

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
      rx: -ny * 22,
      ry: nx * 24,
      tx: nx * 5,
      ty: ny * 5,
    }
    scheduleFrame()
  }

  const handlePointerLeave = () => {
    targetRef.current = {rx: 0, ry: 0, tx: 0, ty: 0}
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
      title="移动鼠标感受 3D 悬浮 · 点击触发全息脉冲"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleClick()
        }
      }}
    >
      <span className={s.ambientAura} aria-hidden="true" />

      <div ref={cardRef} className={s.prismCarrier}>
        <img
          src="/images/brand-icon.png"
          alt="颢华科技"
          width={68}
          height={68}
          draggable={false}
          className={s.crystalImg}
        />
      </div>

      {bursts.map((id) => (
        <span key={id} className={s.burstLayer} aria-hidden="true">
          <span className={s.shockwave} />
          {PARTICLE_ANGLES.map((deg, idx) => (
            <span
              key={deg}
              className={s.particle}
              style={{
                '--angle': `${deg}deg`,
                '--dist': `${42 + (idx % 3) * 12}px`,
                '--delay': `${(idx % 4) * 20}ms`,
              }}
            />
          ))}
        </span>
      ))}
    </div>
  )
}
