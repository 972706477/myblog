'use client'

import Link from 'next/link'
import {useSiteTheme} from '@/app/providers'
import s from './Footer.module.css'

// 全站统一 Apple 官网风格无缝通栏页脚
export default function Footer() {
  const {resolvedMode} = useSiteTheme()
  const appleClass = resolvedMode === 'dark' ? s.appleDark : s.appleLight

  return (
    <footer className={`${s.footer} ${appleClass}`}>
      <div className={s.appleWrap}>
        <div className={s.inner}>
          <p className={s.copy}>© 2026 颢华科技 · 作品与技术笔记</p>
          <nav className={s.links} aria-label="页脚导航">
            <Link href="/" className={s.link}>首页</Link>
            <Link href="/projects" className={s.link}>作品</Link>
            <Link href="/notes" className={s.link}>笔记</Link>
            <Link href="/about" className={s.link}>关于</Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
