import Link from 'next/link'
import {QuietGlass} from './QuietEffects'
import AnimatedIcon from './AnimatedIcon'
import s from './ProjectsView.module.css'

// 状态 → 徽章颜色（保留给 ProjectDetail 使用）
export const statusVariant = {
  进行中: 'info',
  已完成: 'success',
  已归档: 'neutral',
}

const statusBadgeClass = {
  进行中: 'm3-badge m3-badge-primary',
  已完成: 'm3-badge m3-badge-tertiary',
  已归档: 'm3-badge',
}

// M3 项目卡片：封面 + 图标/名称 + 摘要 + 年份/状态 + 技术栈标签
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
        <div className={s.cardHead}>
          <AnimatedIcon name="文件夹" size={24} />
          <h3>{project.name}</h3>
        </div>
        <p className={s.tagline}>{project.tagline}</p>
        <div className={s.metaRow}>
          <span>{project.year}</span>
          <span className={statusBadgeClass[project.status] ?? 'm3-badge'}>{project.status}</span>
        </div>
      </div>
      <div className={s.stackRow}>
        {(project.stack ?? []).map((tech) => (
          <span key={tech} className="m3-badge m3-badge-secondary">
            {tech}
          </span>
        ))}
      </div>
    </Link>
  )
}
