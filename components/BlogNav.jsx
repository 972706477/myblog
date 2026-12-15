'use client'

import {useCallback, useEffect, useRef, useState} from 'react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useSiteTheme} from '@/app/providers'
import SearchPalette from './SearchPalette.jsx'
import GeekTerminal from './GeekTerminal'
import s from './BlogNav.module.css'

function BrandMark() {
  return (
    <img
      src="/images/brand-icon.png"
      alt=""
      width={22}
      height={22}
      className={s.brandIcon}
      aria-hidden="true"
    />
  )
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7.5" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  )
}

function TerminalIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

// Apple 官网风格三栏中轴全局导航：左品牌 + 正中导航 + 右侧无框极简图标 + 滚动感知毛玻璃
export default function BlogNav() {
  const pathname = usePathname()
  const {resolvedMode, changeMode} = useSiteTheme()
  const [searchOpen, setSearchOpen] = useState(false)
  const [terminalOpen, setTerminalOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const itemRefs = useRef([])
  const [indicator, setIndicator] = useState({left: 0, width: 0, ready: false})

  const menuItems = [
    {label: '首页', href: '/', match: (p) => p === '/'},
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
      left: el.offsetLeft + 14,
      width: Math.max(12, el.offsetWidth - 28),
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
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, {passive: true})
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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

  const isDark = resolvedMode === 'dark'
  const toggleMode = () => changeMode(isDark ? 'light' : 'dark')

  return (
    <>
      <header
        className={`${s.header} ${isDark ? s.dark : s.light} ${scrolled ? s.scrolled : s.atTop}`}
      >
        <div className={s.inner}>
          <Link href="/" className={s.brand} aria-label="颢华科技首页">
            <span className={s.brandMark}>
              <BrandMark />
            </span>
            <span>颢华科技</span>
          </Link>

          <nav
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

          <div className={s.actions}>
            <button
              type="button"
              className={s.iconBtn}
              onClick={() => setSearchOpen(true)}
              aria-label="搜索项目和笔记（Ctrl+K）"
              title="搜索（Ctrl / ⌘ + K）"
            >
              <SearchIcon />
            </button>

            <button
              type="button"
              className={s.iconBtn}
              onClick={() => setTerminalOpen(true)}
              aria-label="打开交互终端（Ctrl+\）"
              title="交互终端（Ctrl + \）"
            >
              <TerminalIcon />
            </button>

            <button
              type="button"
              className={s.iconBtn}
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
