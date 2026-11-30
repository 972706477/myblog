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
    <span className={styles.corner} role="button" tabIndex={0} aria-label={open ? '合上个人介绍' : '揭开右下角，查看联系方式'} aria-expanded={open} onClick={() => setOpen(value => !value)} onKeyDown={event => {if (event.key === 'Enter' || event.key === ' ') {event.preventDefault(); setOpen(value => !value)}}} />
  </section>
}
