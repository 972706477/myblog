'use client'
import {useEffect, useRef, useState} from 'react'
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
  const secret = <div className={styles.secret}><h2>联系我</h2><p>关于作品、想法，<br />或只是打个招呼。</p><a href="tel:13425755092" aria-label="拨打电话 13425755092">134 2575 5092</a><div className={styles.qrPlaceholder} role="img" aria-label="微信二维码占位，暂不可扫码"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M15 15h6v6h-6Z"/></svg><strong>微信二维码</strong><small>待上传 · 暂不可扫码</small></div></div>
  const front = <div className={styles.front}>{children}</div>
  return <section className={`${className} ${styles.wrapper}`}>
    <div ref={stage} className={styles.stage} onMouseMove={event => {const box = event.currentTarget.getBoundingClientRect(); setHover(event.clientX > box.right - 80 && event.clientY > box.bottom - 100)}} onMouseLeave={() => setHover(false)}>
      {Peel && !open ? <Peel side="right" mode="cursor" reveal={240} zone={110} curl={100} bow={25} shade={0.2} under={secret} style={{height}}>{front}</Peel> : <>
        <div className={styles.under} aria-hidden={!open} inert={!open ? true : undefined}>{secret}</div>
        <div className={styles.sheet} data-open={open} data-hover={hover} aria-hidden={open} inert={open ? true : undefined}>{front}</div>
      </>}
    </div>
    <span className={styles.corner} role="button" tabIndex={0} aria-label={open ? '合上个人介绍' : '揭开右下角，查看联系方式'} aria-expanded={open} onClick={() => setOpen(value => !value)} onKeyDown={event => {if (event.key === 'Enter' || event.key === ' ') {event.preventDefault(); setOpen(value => !value)}}} />
  </section>
}
