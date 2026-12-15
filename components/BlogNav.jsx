'use client'

import {useCallback, useEffect, useRef, useState} from 'react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useSiteTheme} from '@/app/providers'
import SearchPalette from './SearchPalette.jsx'
import GeekTerminal from './GeekTerminal'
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

function TerminalIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </svg>
  )
}

// 顶部科技风应用栏：几何标志 + 无衬线字标 + 弹性滑块导航 + 搜索/终端/明暗切换
export default function BlogNav() {
  const pathname = usePathname()
  const {mode, changeMode} = useSiteTheme()
  const [searchOpen, setSearchOpen] = useState(false)
  const [terminalOpen, setTerminalOpen] = useState(false)

  const navRef = useRef(null)
  const itemRefs = useRef([])
  const [indicator, setIndicator] = useState({left: 0, width: 0, ready: false})

  const menuItems = [
    {label: '首页', href: '/', match: (p) => p === '/'},
    {label: '终末', href: '/showcase', match: (p) => p.startsWith('/showcase')},
    {label: '空间', href: '/spatial', match: (p) => p.startsWith('/spatial')},
    {label: '赛博', href: '/cyber', match: (p) => p.startsWith('/cyber')},
    {label: '先锋', href: '/editorial', match: (p) => p.startsWith('/editorial')},
    {label: '作品', href: '/projects', match: (p) => p.startsWith('/projects')},
    {label: '笔记', href: '/notes', match: (p) => p.startsWith('/notes')},
    {label: '关于', href: '/about', match: (p) => p === '/about'},
  ]

  const activeIndex = menuItems.findIndex((item) => item.match(pathname))

  const moveIndicatorTo = useCallback((idx) => {
    const el = itemRefs.current[idx]
    if (!el) {
      setIndicator((prev) => ({...prev, ready: false}))
      return
    }
    setIndicator({
      left: el.offsetLeft + 12,
      width: Math.max(12, el.offsetWidth - 24),
      ready: true,
    })
  }, [])

  useEffect(() => {
    moveIndicatorTo(activeIndex)
    const onResize = () => moveIndicatorTo(activeIndex)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [activeIndex, moveIndicatorTo])

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      } else if ((event.metaKey || event.ctrlKey) && event.key === '\\') {
        event.preventDefault()
        setTerminalOpen((prev) => !prev)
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

            <nav
              ref={navRef}
              className={s.nav}
              aria-label="主导航"
              onMouseLeave={() => moveIndicatorTo(activeIndex)}
            >
              {menuItems.map((item, idx) => {
                const active = idx === activeIndex
                return (
                  <Link
                    key={item.href}
                    ref={(node) => {
                      itemRefs.current[idx] = node
                    }}
                    href={item.href}
                    className={s.navItem}
                    aria-current={active ? 'page' : undefined}
                    onMouseEnter={() => moveIndicatorTo(idx)}
                  >
                    {item.label}
                  </Link>
                )
              })}
              <span
                className={s.navIndicator}
                aria-hidden="true"
                style={{
                  opacity: indicator.ready ? 1 : 0,
                  width: `${indicator.width}px`,
                  transform: `translateX(${indicator.left}px)`,
                }}
              />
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
              onClick={() => setTerminalOpen(true)}
              aria-label="打开极客交互终端（Ctrl+\）"
              title="打开极客交互终端（Ctrl + \）"
            >
              <TerminalIcon />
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
      <GeekTerminal isOpen={terminalOpen} onClose={() => setTerminalOpen(false)} />
    </>
  )
}
