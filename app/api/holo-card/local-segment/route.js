import {NextResponse} from 'next/server'
import {parseBase64Image, readJsonBodySafe, runLocalSegment} from '@/lib/holo-card-worker'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request) {
  try {
    const body = await readJsonBodySafe(request)
    const {buffer, mimeType} = parseBase64Image(body.imageBase64)
    const result = await runLocalSegment({
      buffer,
      mimeType,
      model: body.model || 'medium',
    })
    return NextResponse.json({ok: true, ...result})
  } catch (err) {
    console.error('[HoloCard Local Segment Error]', err)
    return NextResponse.json(
      {ok: false, error: err?.message || '本地模型抠图失败'},
      {status: 500}
    )
  }
}
