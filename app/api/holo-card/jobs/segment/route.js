import {NextResponse} from 'next/server'
import {enqueueSegmentJob, parseBase64Image, readJsonBodySafe} from '@/lib/holo-card-worker'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request) {
  try {
    const body = await readJsonBodySafe(request)
    const {buffer, mimeType} = parseBase64Image(body.imageBase64)
    const queued = enqueueSegmentJob({
      buffer,
      mimeType,
      model: body.model || 'medium',
    })
    return NextResponse.json({ok: true, ...queued}, {status: 202})
  } catch (err) {
    return NextResponse.json(
      {ok: false, error: err?.message || '提交任务失败'},
      {status: 400}
    )
  }
}
