const SKIP_SMALL_WEBP_BYTES = 80 * 1024

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = (error) => {
      URL.revokeObjectURL(url)
      reject(error)
    }
    img.src = url
  })
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality)
  })
}

function replaceExtension(name, ext) {
  const base = String(name || 'image').replace(/\.[^.]+$/, '')
  return `${base}.${ext}`
}

/**
 * 在浏览器端将上传图片等比缩放并压缩为 WebP，显著减小首屏传输体积。
 * GIF 动图会原样跳过；压缩失败或压缩后体积未减小时回退为原文件。
 */
export async function compressImageForUpload(
  file,
  {maxWidth = 1400, maxHeight = 1400, quality = 0.82} = {}
) {
  if (!file || typeof file.type !== 'string' || !file.type.startsWith('image/')) return file
  if (file.type === 'image/gif' || file.type === 'image/svg+xml' || /\.svg$/i.test(file.name || '')) return file
  if (file.type === 'image/webp' && file.size <= SKIP_SMALL_WEBP_BYTES) return file

  try {
    const img = await loadImage(file)
    const naturalWidth = img.naturalWidth || img.width
    const naturalHeight = img.naturalHeight || img.height
    if (!naturalWidth || !naturalHeight) return file

    const scale = Math.min(1, maxWidth / naturalWidth, maxHeight / naturalHeight)
    const width = Math.max(1, Math.round(naturalWidth * scale))
    const height = Math.max(1, Math.round(naturalHeight * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, width, height)

    let blob = await canvasToBlob(canvas, 'image/webp', quality)
    let ext = 'webp'

    // 极少数不支持 canvas 导出 webp 的浏览器会回退成 image/png，此时若非透明图尝试 jpeg
    if (!blob || blob.type !== 'image/webp') {
      if (file.type === 'image/jpeg') {
        blob = await canvasToBlob(canvas, 'image/jpeg', quality)
        ext = 'jpg'
      } else {
        return file
      }
    }

    if (!blob || blob.size >= file.size) return file
    return new File([blob], replaceExtension(file.name, ext), {
      type: blob.type,
      lastModified: Date.now(),
    })
  } catch {
    return file
  }
}
