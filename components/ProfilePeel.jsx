'use client'
import {useEffect, useRef, useState} from 'react'
import Link from 'next/link'
import styles from './ProfilePeel.module.css'

export default function ProfilePeel({children, className}) {
  const [Peel, setPeel] = useState(null)
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState(false)
  const stage = useRef(null)
  const [height, setHeight] = useState(600)
  useEffect(() => {
    let disposed = false
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      import('./canvasui/Peel').then(module => {
        if (!disposed && module.supportsHtmlInCanvas()) {
          setHeight(stage.current?.getBoundingClientRect().height || 600)
          setPeel(() => module.Peel)
        }
      }).catch(() => {})
    }
    return () => {disposed = true}
  }, [])
  const secret = <div className={styles.secret}><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z" /></svg><h2>你发现了隐藏角落。</h2><p>有些想法还在路上，<br />有些故事，藏在作品背后。</p><Link href="/projects">探索我的作品 →</Link><Link href="/notes">翻翻学习笔记 →</Link></div>
  const front = <div className={styles.front}>{children}</div>
  return <section className={`${className} ${styles.wrapper}`}>
    <div ref={stage} className={styles.stage} onMouseMove={event => {const box = event.currentTarget.getBoundingClientRect(); setHover(event.clientX > box.right - 64)}} onMouseLeave={() => setHover(false)}>
      {Peel && !open ? <Peel side="right" mode="cursor" reveal={240} zone={110} curl={100} bow={25} shade={0.2} under={secret} style={{height}}>{front}</Peel> : <>
        <div className={styles.under} aria-hidden={!open} inert={!open ? true : undefined}>{secret}</div>
        <div className={styles.sheet} data-open={open} data-hover={hover} aria-hidden={open} inert={open ? true : undefined}>{front}</div>
      </>}
    </div>
    <button className={styles.trigger} type="button" aria-expanded={open} onClick={() => setOpen(value => !value)}>{open ? '盖回介绍 ↖' : '揭开一角 ↗'}</button>
  </section>
}
