'use client'

import {useSiteTheme} from '@/app/providers'
import BlogNav from '@/components/BlogNav'
import Footer from '@/components/Footer'
import MagneticDotField from '@/components/MagneticDotField'

// 公共站点外壳：M3 顶部应用栏 + 物理磁力点阵场 + 12 列栅格内容区 + 页脚
export default function SiteLayout({children}) {
  const {mode} = useSiteTheme()

  return (
    <div className="m3-site" data-mode={mode}>
      <MagneticDotField />
      <BlogNav />
      <main className="m3-main" style={{position: 'relative', zIndex: 1}}>{children}</main>
      <div style={{position: 'relative', zIndex: 1}}>
        <Footer />
      </div>
    </div>
  )
}
