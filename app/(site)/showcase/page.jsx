import EndfieldShowcase from '@/components/EndfieldShowcase'
import {getAllNotes, getAllProjects, getSiteInfo} from '@/lib/data'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: '工程展厅',
  description: '颢华科技 · 工业机能风全屏交互式技术展厅，实时展示项目架构、并发流水线模拟与一线工程笔记。',
}

export default async function ShowcasePage() {
  const [projects, notes, site] = await Promise.all([
    getAllProjects(),
    getAllNotes(),
    getSiteInfo(),
  ])

  return <EndfieldShowcase projects={projects} notes={notes} author={site.author} />
}
