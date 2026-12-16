import {NextResponse} from 'next/server'
import {getJobStatus} from '@/lib/holo-card-worker'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(_request, context) {
  const {jobId} = await context.params
  const data = getJobStatus(String(jobId || '').trim())
  if (!data) {
    return NextResponse.json(
      {ok: false, error: '任务不存在或已过期'},
      {status: 404}
    )
  }
  return NextResponse.json(data)
}
