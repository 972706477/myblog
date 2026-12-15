import AppleShowcase from '@/components/AppleShowcase'
import {getAllNotes, getAllProjects, getSiteInfo} from '@/lib/data'

export const dynamic = 'force-dynamic'

// 首页（服务端组件）：全面启用 Apple 官网风格（原 HomeView 组件保留在 components/HomeView.jsx 备用）
export default async function Home() {
  const [projects, notes, site] = await Promise.all([getAllProjects(), getAllNotes(), getSiteInfo()])
  return <AppleShowcase projects={projects} notes={notes} author={site.author} />
}
