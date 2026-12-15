import EditorialShowcase from '@/components/EditorialShowcase'
import {getAllNotes, getAllProjects, getSiteInfo} from '@/lib/data'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: '先锋杂志展厅',
  description: '颢华科技 · Awwwards / 瑞士国际主义先锋排版风格全屏交互展厅。',
}

export default async function EditorialPage() {
  const [projects, notes, site] = await Promise.all([
    getAllProjects(),
    getAllNotes(),
    getSiteInfo(),
  ])
  return <EditorialShowcase projects={projects} notes={notes} author={site.author} />
}
