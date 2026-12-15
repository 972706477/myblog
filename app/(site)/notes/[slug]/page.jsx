export const dynamic = 'force-dynamic'

import ContentRecommendations from '@/components/ContentRecommendations'
import {recommend} from '@/lib/recommendations'
import {findRouteSlugIndex} from '@/lib/route-slug'
import {notFound} from 'next/navigation'
import NoteDetail from '@/components/NoteDetail'
import {getAllNotes, getAllProjects, getSiteInfo} from '@/lib/data'

// 每篇笔记的浏览器标题
export async function generateMetadata({params}) {
  const {slug} = await params
  const notes = await getAllNotes()
  const note = notes[findRouteSlugIndex(notes, slug)]
  return {title: note ? note.title : '笔记不存在'}
}

export default async function Page({params}) {
  const {slug} = await params
  const [notes, projects, site] = await Promise.all([getAllNotes(), getAllProjects(), getSiteInfo()])
  const index = findRouteSlugIndex(notes, slug)
  if (index === -1) notFound()

  const note = notes[index]
  // 数组按发布时间从新到旧排列：index-1 是更新的，index+1 是更早的
  const related = (note.relatedProjectSlugs ?? [])
    .map(slug => projects.find(item => item.slug === slug))
    .filter(Boolean)
  const relatedSlugs = new Set(related.map(item => item.slug))
  return (
    <NoteDetail
      note={note}
      author={site.author}
      recommendations={
        <>
          <ContentRecommendations heading="关联项目" items={related.map(item => ({
            href: '/projects/' + item.slug,
            title: item.name,
            kind: '项目',
            matched: true,
          }))} />
          <ContentRecommendations items={recommend(note, 'notes', notes, projects.filter(item => !relatedSlugs.has(item.slug)))} />
        </>
      }
      newer={index > 0 ? notes[index - 1] : null}
      older={index < notes.length - 1 ? notes[index + 1] : null}
    />
  )
}
