'use client'

import {useEffect, useState} from 'react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useSiteTheme} from '@/app/providers'
import SearchPalette from './SearchPalette.jsx'
import AnimatedIcon from './AnimatedIcon'
import s from './BlogNav.module.css'

function BrandMark() {
  return (
    <img
      src="/images/brand-icon.png"
      alt=""
      width={26}
      height={26}
      className={s.brandIcon}
      aria-hidden="true"
    />
  )
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

// 顶部科技风应用栏：几何标志 + 无衬线字标 + 底线导航 + 搜索与明暗切换
export default function BlogNav() {
  const pathname = usePathname()
  const {mode, changeMode} = useSiteTheme()
  const [searchOpen, setSearchOpen] = useState(false)

  const menuItems = [
    {label: '首页', href: '/', match: (p) => p === '/'},
    {label: '作品', href: '/projects', match: (p) => p.startsWith('/projects')},
    {label: '笔记', href: '/notes', match: (p) => p.startsWith('/notes')},
    {label: '关于', href: '/about', match: (p) => p === '/about'},
  ]

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const isDark = mode === 'dark'
  const toggleMode = () => changeMode(isDark ? 'light' : 'dark')

  return (
    <>
      <header className={s.header}>
        <div className={`m3-container ${s.inner}`}>
          <div className={s.left}>
            <Link href="/" className={s.brand} aria-label="颢华科技首页">
              <span className={s.brandMark}>
                <BrandMark />
              </span>
              <span>颢华科技</span>
            </Link>

            <nav className={s.nav} aria-label="主导航">
              {menuItems.map((item) => {
                const active = item.match(pathname)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={s.navItem}
                    aria-current={active ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className={s.actions}>
            <button
              type="button"
              className={s.searchBtn}
              onClick={() => setSearchOpen(true)}
              aria-label="搜索项目和笔记（Ctrl+K）"
              title="搜索项目和笔记（Ctrl/⌘ + K）"
            >
              <AnimatedIcon name="搜索" size={17} />
              <span className={s.searchLabel}>搜索</span>
              <kbd className={s.kbd}>Ctrl K</kbd>
            </button>

            <button
              type="button"
              className={s.modeBtn}
              onClick={toggleMode}
              aria-label={isDark ? '切换到浅色模式' : '切换到暗色模式'}
              title={isDark ? '切换到浅色模式' : '切换到暗色模式'}
            >
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
        </div>
      </header>

      <SearchPalette isOpen={searchOpen} onOpenChange={setSearchOpen} />
    </>
  )
}
