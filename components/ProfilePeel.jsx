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
  const secret = <div className={styles.secret}><div className={styles.contact}><div className={styles.identity}><span className={styles.avatar} aria-hidden="true">A</span><span>保持联系<small>一起聊聊新的想法</small></span></div><h2>很高兴认识你。</h2><p>项目交流，或简单问候，<br />都欢迎来找我。</p><a className={styles.phone} href="tel:13425755092" aria-label="拨打电话 13425755092"><small>电话联系</small><strong>134 2575 5092</strong></a><figure className={styles.qr}><img src="/images/wechat-qr.png" alt="我的微信二维码，使用微信扫一扫添加好友" width="610" height="566" /><figcaption>微信扫一扫，添加好友</figcaption></figure><span className={styles.note}>从一个想法，开始一段对话。</span></div></div>
  const front = <div className={styles.front}>{children}</div>
  return <section className={`${className} ${styles.wrapper}`}>
    <div ref={stage} className={styles.stage} onMouseMove={event => {const box = event.currentTarget.getBoundingClientRect(); setHover(event.clientX > box.right - 80 && event.clientY > box.bottom - 100)}} onMouseLeave={() => setHover(false)}>
      {Peel && !open ? <Peel side="right" mode="cursor" reveal={240} zone={110} curl={100} bow={25} shade={0.2} under={secret} style={{height}}>{front}</Peel> : <>
        <div className={styles.under} aria-hidden={!open} inert={!open ? true : undefined}>{secret}</div>
        <div className={styles.sheet} data-open={open} data-hover={hover} aria-hidden={open} inert={open ? true : undefined}>{front}</div>
      </>}
    </div>
    <span className={styles.hint} aria-hidden="true">{open ? '轻触卷角，合上介绍' : '揭开右下角，联系我'}<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 5c10 0 9 8 14 12m-7 0h7v-7" /></svg></span>
    <span className={styles.corner} role="button" tabIndex={0} aria-label={open ? '合上个人介绍' : '揭开右下角，查看联系方式'} aria-expanded={open} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onClick={() => setOpen(value => !value)} onKeyDown={event => {if (event.key === 'Enter' || event.key === ' ') {event.preventDefault(); setOpen(value => !value)}}}>
      <svg viewBox="0 0 80 80" fill="none" aria-hidden="true"><defs><linearGradient id="peel-paper-back" x1="30" y1="30" x2="72" y2="76" gradientUnits="userSpaceOnUse"><stop stopColor="#fff"/><stop offset=".55" stopColor="#e6edf3"/><stop offset="1" stopColor="#afc0cf"/></linearGradient></defs><path d="M2 78C30 74 46 58 54 42C62 26 72 10 78 2L78 78Z" fill="#203b3226"/><path d="M0 72C26 69 44 49 48 36C53 20 65 5 72 0C68 22 65 47 72 72C48 65 21 68 0 72Z" fill="url(#peel-paper-back)" stroke="#bbcbd7" strokeWidth=".7"/></svg>
    </span>
  </section>
}
