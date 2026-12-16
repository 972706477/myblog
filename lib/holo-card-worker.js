import crypto from 'node:crypto'

const MAX_CONCURRENT = Math.max(
  1,
  parseInt(process.env.HOLO_MAX_CONCURRENT || process.env.MAX_CONCURRENT || '1', 10) || 1
)
const JOB_TTL_MS = 5 * 60 * 1000 // 完成后的任务结果 5 分钟后自动清理释放内存
const MAX_BODY_BYTES = 25 * 1024 * 1024 // 最大允许 25MB JSON 请求体

// 使用 globalThis 保持单例，确保 Next.js 各 API Route chunk 共享同一份任务队列与模型缓存
function getState() {
  if (!globalThis.__holoCardWorkerState) {
    const state = {
      bgRemovalMod: null,
      modelPreloadState: 'idle', // idle | loading | ready | error
      jobs: new Map(),
      pendingQueue: [],
      activeCount: 0,
      cleanupStarted: false,
      prewarmStarted: false,
    }
    const timer = setInterval(() => {
      const now = Date.now()
      for (const [id, job] of state.jobs.entries()) {
        if (job.finishedAt && now - job.finishedAt > JOB_TTL_MS) {
          state.jobs.delete(id)
        }
      }
    }, 60 * 1000)
    if (typeof timer.unref === 'function') timer.unref()
    state.cleanupStarted = true
    globalThis.__holoCardWorkerState = state
  }
  return globalThis.__holoCardWorkerState
}

async function getBgRemoval() {
  const state = getState()
  if (!state.bgRemovalMod) {
    state.bgRemovalMod = await import('@imgly/background-removal-node')
  }
  return state.bgRemovalMod
}

// 可选：通过环境变量 HOLO_PREWARM=1 开启自动预热（默认按需加载，避免闲置时占用博客服务器内存）
export function maybePrewarmModel() {
  const state = getState()
  if (state.prewarmStarted || process.env.HOLO_PREWARM !== '1') return
  state.prewarmStarted = true
  ;(async () => {
    try {
      state.modelPreloadState = 'loading'
      const {preload} = await getBgRemoval()
      if (typeof preload === 'function') {
        console.log('[HoloCard Worker] 正在后台预热 IS-Net 模型缓存...')
        await preload({model: 'medium'})
        state.modelPreloadState = 'ready'
        console.log('[HoloCard Worker] IS-Net 模型预热完成')
      } else {
        state.modelPreloadState = 'ready'
      }
    } catch (err) {
      state.modelPreloadState = 'error'
      console.warn('[HoloCard Worker] 模型预热跳过（将在首次请求时自动加载）:', err?.message || err)
    }
  })()
}

export function parseBase64Image(imageBase64) {
  if (!imageBase64 || typeof imageBase64 !== 'string') {
    throw new Error('缺少 imageBase64 图片数据')
  }
  const match = imageBase64.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/)
  const mimeType = match ? match[1] : 'image/jpeg'
  const pureBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '')
  return {buffer: Buffer.from(pureBase64, 'base64'), mimeType}
}

export async function readJsonBodySafe(request) {
  const contentLength = Number(request.headers.get('content-length') || 0)
  if (contentLength > MAX_BODY_BYTES) {
    throw new Error('图片体积过大（最大支持 20MB）')
  }
  const text = await request.text()
  if (Buffer.byteLength(text, 'utf8') > MAX_BODY_BYTES) {
    throw new Error('图片体积过大（最大支持 20MB）')
  }
  try {
    return text ? JSON.parse(text) : {}
  } catch {
    throw new Error('请求 JSON 解析失败')
  }
}

export async function runLocalSegment({buffer, mimeType = 'image/jpeg', model = 'medium'}) {
  const state = getState()
  const {removeBackground} = await getBgRemoval()
  const safeModel = model === 'small' ? 'small' : 'medium'

  const inputBlob = new Blob([buffer], {type: mimeType})
  console.log(
    `[HoloCard Worker] 开始执行抠图 (model=${safeModel}, ${(buffer.length / 1024).toFixed(1)} KB)...`
  )
  const startTime = Date.now()
  if (state.modelPreloadState === 'idle') {
    state.modelPreloadState = 'loading'
  }

  const resultBlob = await removeBackground(inputBlob, {
    model: safeModel,
    output: {
      format: 'image/png',
      quality: 1,
    },
  })

  state.modelPreloadState = 'ready'
  const pngBuf = Buffer.from(await resultBlob.arrayBuffer())
  const elapsed = Number(((Date.now() - startTime) / 1000).toFixed(2))
  console.log(`[HoloCard Worker] 抠图完成，耗时 ${elapsed}s`)

  return {
    fgDataUrl: `data:image/png;base64,${pngBuf.toString('base64')}`,
    elapsedSec: elapsed,
    model: safeModel,
  }
}

function processQueue() {
  const state = getState()
  while (state.activeCount < MAX_CONCURRENT && state.pendingQueue.length > 0) {
    const jobId = state.pendingQueue.shift()
    const job = state.jobs.get(jobId)
    if (!job) continue

    state.activeCount++
    job.status = 'processing'
    job.startedAt = Date.now()

    runLocalSegment(job.payload)
      .then((result) => {
        job.status = 'done'
        job.result = result
        job.finishedAt = Date.now()
        job.payload = null // 立即释放原始输入 Buffer
      })
      .catch((err) => {
        console.error(`[HoloCard Worker] 任务 ${jobId} 失败:`, err)
        job.status = 'error'
        job.error = err?.message || '后台模型抠图失败'
        job.finishedAt = Date.now()
        job.payload = null
      })
      .finally(() => {
        state.activeCount--
        processQueue()
      })
  }
}

export function enqueueSegmentJob(payload) {
  const state = getState()
  const jobId = crypto.randomBytes(8).toString('hex')
  state.jobs.set(jobId, {
    id: jobId,
    status: 'queued',
    createdAt: Date.now(),
    startedAt: null,
    finishedAt: null,
    payload,
    result: null,
    error: null,
  })
  state.pendingQueue.push(jobId)
  processQueue()
  const queuePosition = state.pendingQueue.indexOf(jobId) + 1
  return {
    jobId,
    status: queuePosition > 0 ? 'queued' : 'processing',
    queuePosition,
  }
}

export function getJobStatus(jobId) {
  const state = getState()
  const job = state.jobs.get(jobId)
  if (!job) return null
  const queuePosition = job.status === 'queued' ? state.pendingQueue.indexOf(jobId) + 1 : 0
  return {
    ok: true,
    jobId: job.id,
    status: job.status,
    queuePosition,
    ...(job.result || {}),
    ...(job.error ? {error: job.error} : {}),
  }
}

export function getHealthStatus() {
  const state = getState()
  maybePrewarmModel()
  return {
    ok: true,
    provider: 'local-isnet',
    mode: 'async-worker',
    modelPreloadState: state.modelPreloadState,
    activeJobs: state.activeCount,
    queuedJobs: state.pendingQueue.length,
  }
}
