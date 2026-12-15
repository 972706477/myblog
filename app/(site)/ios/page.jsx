import IosShowcase from '@/components/IosShowcase'
import {getAllNotes, getAllProjects, getSiteInfo} from '@/lib/data'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'iOS 18 交互展厅',
  description: '颢华科技 · iOS 18 / iPadOS 18 灵动岛与小组件风格全屏交互展厅。',
}

export default async function IosPage() {
  const [projects, notes, site] = await Promise.all([
    getAllProjects(),
    getAllNotes(),
    getSiteInfo(),
  ])
  return <IosShowcase projects={projects} notes={notes} author={site.author} />
}
