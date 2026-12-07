import Link from 'next/link'
import s from './Footer.module.css'

// 页脚：温润纸底结构细线 + 版权落款 + 站内导航
export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className="m3-container">
        <div className={s.inner}>
          <p className={s.copy}>© 2026 我的博客 · 作品与技术笔记</p>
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
