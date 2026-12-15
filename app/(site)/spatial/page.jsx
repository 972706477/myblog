import SpatialShowcase from '@/components/SpatialShowcase'
import {getAllNotes, getAllProjects, getSiteInfo} from '@/lib/data'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: '空间玻璃展厅',
  description: '颢华科技 · Apple VisionOS 液态空间玻璃风格全屏交互展厅。',
}

export default async function SpatialPage() {
  const [projects, notes, site] = await Promise.all([
    getAllProjects(),
    getAllNotes(),
    getSiteInfo(),
  ])
  return <SpatialShowcase projects={projects} notes={notes} author={site.author} />
}
