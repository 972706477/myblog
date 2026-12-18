'use client'

import {createContext, useContext, useEffect, useState} from 'react'
import Link from 'next/link'
import {Theme} from '@astryxdesign/core/theme'
import {LinkProvider} from '@astryxdesign/core/Link'
import {neutralTheme} from '@astryxdesign/theme-neutral/built'
import {themeLoaders} from '@/themes.js'

const ThemeContext = createContext(null)

// 全局 Provider：Astryx 主题 + 统一解析后的 resolvedMode（'light' | 'dark'）
// 所有组件统一读 resolvedMode，彻底杜绝 'system' 状态下导航栏与页面明暗错乱。
export function Providers({children}) {
  const [themeName, setThemeName] = useState('neutral')
  const [mode, setMode] = useState('system')
  const [systemDark, setSystemDark] = useState(false)

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('blog-theme')
      const savedMode = localStorage.getItem('blog-mode')
      if (savedTheme) setThemeName(savedTheme)
      if (savedMode) setMode(savedMode)
    } catch {
      // 隐私模式等场景下 localStorage 不可用，忽略
    }

    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const sync = () => setSystemDark(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const [loaded, setLoaded] = useState(null)
  useEffect(() => {
    if (!Object.hasOwn(themeLoaders, themeName)) return
    let active = true
    themeLoaders[themeName]().then(({default: theme}) => {
      if (active) setLoaded({name: themeName, theme})
    }).catch(() => {
      if (active) setThemeName('neutral')
    })
    return () => { active = false }
  }, [themeName])

  const resolvedMode = mode === 'dark' ? 'dark' : mode === 'light' ? 'light' : systemDark ? 'dark' : 'light'

  const changeTheme = (name) => {
    setThemeName(name)
    try {
      localStorage.setItem('blog-theme', name)
    } catch {}
  }

  const changeMode = (nextMode) => {
    setMode(nextMode)
    try {
      localStorage.setItem('blog-mode', nextMode)
    } catch {}
  }

  return (
    <Theme theme={loaded?.name === themeName ? loaded.theme : neutralTheme} mode={resolvedMode}>
      <LinkProvider component={Link}>
        <ThemeContext.Provider value={{themeName, changeTheme, mode, resolvedMode, changeMode}}>
          {children}
        </ThemeContext.Provider>
      </LinkProvider>
    </Theme>
  )
}

export function useSiteTheme() {
  return useContext(ThemeContext)
}
