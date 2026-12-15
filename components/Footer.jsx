'use client'

import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useSiteTheme} from '@/app/providers'
import s from './Footer.module.css'

// 页脚：细线结构分隔 + 版权落款 + 站内导航（在 /apple 自动切换为 Apple 官网通栏页脚）
export default function Footer() {
  const pathname = usePathname()
  const {mode} = useSiteTheme()
  const isApple = pathname.startsWith('/apple')
  const appleClass = isApple ? (mode === 'dark' ? s.appleDark : s.appleLight) : ''

  return (
    <footer className={`${s.footer} ${appleClass}`}>
      <div className={isApple ? s.appleWrap : 'm3-container'}>
        <div className={s.inner}>
          <p className={s.copy}>© 2026 颢华科技 · 作品与技术笔记</p>
          <nav className={s.links} aria-label="页脚导航">
            <Link href="/" className={s.link}>首页</Link>
            <Link href="/apple" className={s.link}>Apple</Link>
            <Link href="/projects" className={s.link}>作品</Link>
            <Link href="/notes" className={s.link}>笔记</Link>
            <Link href="/about" className={s.link}>关于</Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
