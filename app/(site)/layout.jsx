'use client'

import {useSiteTheme} from '@/app/providers'
import BlogNav from '@/components/BlogNav'
import Footer from '@/components/Footer'

// 公共站点外壳：全站统一 Apple 风格 48px 导航栏 + 内容区 + 无缝通栏页脚
export default function SiteLayout({children}) {
  const {resolvedMode} = useSiteTheme()

  return (
    <div className="m3-site" data-mode={resolvedMode}>
      <BlogNav />
      <main className="m3-main">{children}</main>
      <Footer />
    </div>
  )
}
