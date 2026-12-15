import CyberShowcase from '@/components/CyberShowcase'
import {getAllNotes, getAllProjects, getSiteInfo} from '@/lib/data'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: '赛博霓虹展厅',
  description: '颢华科技 · Cyberpunk 霓虹数字雨与全息故障艺术风格全屏交互展厅。',
}

export default async function CyberPage() {
  const [projects, notes, site] = await Promise.all([
    getAllProjects(),
    getAllNotes(),
    getSiteInfo(),
  ])
  return <CyberShowcase projects={projects} notes={notes} author={site.author} />
}
