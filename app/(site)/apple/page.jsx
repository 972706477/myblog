import AppleShowcase from '@/components/AppleShowcase'
import {getAllNotes, getAllProjects, getSiteInfo} from '@/lib/data'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Apple 官网风展厅',
  description: '颢华科技 · Apple 官网 Keynote 风格全屏交互式工程展示页。',
}

export default async function ApplePage() {
  const [projects, notes, site] = await Promise.all([
    getAllProjects(),
    getAllNotes(),
    getSiteInfo(),
  ])
  return <AppleShowcase projects={projects} notes={notes} author={site.author} />
}
