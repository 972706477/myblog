import Link from 'next/link'
import s from './DetailView.module.css'

export default function ContentRecommendations({items, heading = '相关推荐'}) {
  if (!items.length) return null
  return (
    <section className={s.recSection} aria-label={heading}>
      <h2 className={s.recHeading}>{heading}</h2>
      <div className="m3-grid">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className={s.recItem}>
            <span className={s.recKind}>
              {item.kind}
              {item.matched ? '' : ' · 更多内容'}
            </span>
            <span className={s.recTitle}>{item.title}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
