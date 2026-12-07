import Link from 'next/link'
import {QuietGlass} from './QuietEffects'
import AnimatedIcon from './AnimatedIcon'
import s from './ProjectsView.module.css'

// 保留兼容导出
export const statusVariant = {
  进行中: 'info',
  已完成: 'success',
  已归档: 'neutral',
}

function Arrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

// 编排式无框项目展卡：封面 + 年份/状态纯文本 + 衬线标题 + 摘要 + 技术栈文本
export default function ProjectCard({project}) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      aria-label={`查看项目：${project.name}`}
      className={s.card}
    >
      <div>
        {project.coverUrl && (
          <QuietGlass>
            <img src={project.coverUrl} alt="" loading="lazy" className={s.cover} />
          </QuietGlass>
        )}
        <div className={s.metaRow}>
          {project.year} · {project.status}
        </div>
        <div className={s.cardHead}>
          <AnimatedIcon name="文件夹" size={22} />
          <h2>{project.name}</h2>
        </div>
        <p className={s.tagline}>{project.tagline}</p>
      </div>
      <div className={s.stackFoot}>
        <span>{(project.stack ?? []).join(' · ')}</span>
        <Arrow />
      </div>
    </Link>
  )
}
