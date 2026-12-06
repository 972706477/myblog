'use client'
import {useEffect, useRef, useState} from 'react'
import styles from './ProfilePeel.module.css'

function PhoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  )
}

function PeelCornerIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M7 7h10v10" />
    </svg>
  )
}

export default function ProfilePeel({children, className}) {
  const [Peel, setPeel] = useState(null)
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState(false)
  const stage = useRef(null)

  useEffect(() => {
    let disposed = false
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      import('./canvasui/Peel').then((module) => {
        if (!disposed && module.supportsHtmlInCanvas()) {
          setPeel(() => module.Peel)
        }
      }).catch(() => {})
    }
    return () => {
      disposed = true
    }
  }, [])

  const secret = (
    <div className={styles.secret}>
      <div className={styles.contact}>
        <div className={styles.secretHead}>
          <span className={styles.secretBadge}>联系方式</span>
          {open && (
            <button
              type="button"
              className={styles.closeBtn}
              onClick={() => setOpen(false)}
              aria-label="收起联系方式，返回个人介绍"
            >
              返回介绍
            </button>
          )}
        </div>

        <div className={styles.secretIntro}>
          <h2>很高兴认识你</h2>
          <p>项目交流或简单问候，都欢迎联系。</p>
        </div>

        <a className={styles.phoneCard} href="tel:13425755092" aria-label="拨打电话 13425755092">
          <span className={styles.phoneIcon}>
            <PhoneIcon />
          </span>
          <span className={styles.phoneText}>
            <small>电话联系</small>
            <strong>134 2575 5092</strong>
          </span>
        </a>

        <figure className={styles.qr}>
          <img
            src="/images/wechat-qr.png"
            alt="我的微信二维码，使用微信扫一扫添加好友"
            width="610"
            height="566"
          />
          <figcaption>微信扫一扫 · 添加好友</figcaption>
        </figure>
      </div>
    </div>
  )

  const front = (
    <div className={styles.front}>
      <div className={styles.frontBody}>{children}</div>
      <div className={styles.peelCue}>
        <span className={styles.cueHint}>悬停右侧边缘揭开</span>
        <button
          type="button"
          className={styles.cueButton}
          onClick={() => setOpen(true)}
          aria-label="查看隐藏联系卡"
        >
          <span>联系卡</span>
          <PeelCornerIcon />
        </button>
      </div>
    </div>
  )

  return (
    <section
      className={`${className} ${styles.wrapper}`}
      tabIndex={0}
      aria-label="个人介绍，按回车查看或收起联系方式"
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && event.key === 'Enter') {
          setOpen((value) => !value)
        }
      }}
    >
      <div
        ref={stage}
        className={styles.stage}
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          if (event.clientX > box.right - 80 && event.clientY > box.bottom - 100 && !event.target.closest('a,button')) {
            setOpen((value) => !value)
          }
        }}
        onMouseMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          setHover(event.clientX > box.right - 80 && event.clientY > box.bottom - 100)
        }}
        onMouseLeave={() => setHover(false)}
      >
        {Peel && !open ? (
          <Peel
            side="right"
            mode="cursor"
            reveal={265}
            zone={120}
            curl={100}
            bow={25}
            shade={0.2}
            under={secret}
            style={{width: '100%', height: '100%', flex: 1}}
          >
            {front}
          </Peel>
        ) : (
          <>
            <div className={styles.under} aria-hidden={!open} inert={!open ? true : undefined}>
              {secret}
            </div>
            <div
              className={styles.sheet}
              data-open={open}
              data-hover={hover}
              aria-hidden={open}
              inert={open ? true : undefined}
            >
              {front}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
