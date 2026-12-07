import Link from 'next/link'
import {QuietGlass} from './QuietEffects'
import AnimatedIcon from './AnimatedIcon'
import s from './NotesView.module.css'

// 编排杂志式无框笔记索引：封面 | 日期 | 标题 + 摘要 | #标签
export default function NoteList({list}) {
  return (
    <div className={s.listSurface}>
      {list.map((note) => (
        <Link key={note.slug} href={`/notes/${note.slug}`} className={s.row}>
          {note.coverUrl && (
            <QuietGlass>
              <img src={note.coverUrl} alt="" loading="lazy" className={s.thumb} />
            </QuietGlass>
          )}
          <time dateTime={note.date} className={s.dateCol}>
            {String(note.date ?? '').slice(0, 10)}
          </time>
          <div className={s.mainCol}>
            <div className={s.titleRow}>
              <AnimatedIcon name="文档" size={20} />
              <h2>{note.title}</h2>
            </div>
            <p className={s.excerpt}>{note.excerpt}</p>
          </div>
          <div className={s.tagsCol}>
            {(note.tags ?? []).map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </div>
        </Link>
      ))}
    </div>
  )
}
