export const dynamic = 'force-dynamic'

import ContentRecommendations from '@/components/ContentRecommendations'
import {recommend} from '@/lib/recommendations'
import {findRouteSlugIndex} from '@/lib/route-slug'
import {notFound} from 'next/navigation'
import ProjectDetail from '@/components/ProjectDetail'
import {getAllNotes, getAllProjects, getSiteInfo} from '@/lib/data'

// 每个项目页的浏览器标题
export async function generateMetadata({params}) {
  const {slug} = await params
  const projects = await getAllProjects()
  const project = projects[findRouteSlugIndex(projects, slug)]
  return {title: project ? project.name : '项目不存在'}
}

export default async function Page({params}) {
  const {slug} = await params
  const [notes, projects, site] = await Promise.all([getAllNotes(), getAllProjects(), getSiteInfo()])
  const index = findRouteSlugIndex(projects, slug)
  if (index === -1) notFound()

  const project = projects[index]
  // 数组按从新到旧排列：index-1 是更新的，index+1 是更早的
  const related = (project.relatedNoteSlugs ?? [])
    .map(slug => notes.find(item => item.slug === slug))
    .filter(Boolean)
  const relatedSlugs = new Set(related.map(item => item.slug))
  return (
    <ProjectDetail
      project={project}
      author={site.author}
      recommendations={
        <>
          <ContentRecommendations heading="关联笔记" items={related.map(item => ({
            href: '/notes/' + item.slug,
            title: item.title,
            kind: '笔记',
            matched: true,
          }))} />
          <ContentRecommendations items={recommend(project, 'projects', notes.filter(item => !relatedSlugs.has(item.slug)), projects)} />
        </>
      }
      newer={index > 0 ? projects[index - 1] : null}
      older={index < projects.length - 1 ? projects[index + 1] : null}
    />
  )
}
