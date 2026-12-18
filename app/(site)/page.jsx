import {unstable_cache} from 'next/cache'
import AppleShowcase from '@/components/AppleShowcase'
import {getHomeData} from '@/lib/data'

export const dynamic = 'force-dynamic'

const loadHome = unstable_cache(getHomeData, ['home-v1'], {revalidate: 300, tags: ['home']})

export default async function Home() {
  const data = await loadHome()
  return <AppleShowcase {...data} />
}
