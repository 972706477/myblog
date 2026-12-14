// 一键压缩服务器上已有的 .note-images 图片（转为 WebP 并同步更新数据库里的 URL）
// 用法（在服务器上项目根目录执行）：
//   npm install --no-save sharp && node scripts/compress-note-images.mjs
// 可选参数：
//   --cleanup   更新数据库后删除压缩前的旧图片文件（默认保留旧文件以确保安全）
//   --dry-run   仅预演压缩结果，不写文件也不改数据库

import {createHash} from 'node:crypto'
import {existsSync} from 'node:fs'
import {readdir, readFile, unlink, writeFile} from 'node:fs/promises'
import path from 'node:path'
import mysql from 'mysql2/promise'

if (existsSync('.env.local')) process.loadEnvFile('.env.local')

let sharp
try {
  ;({default: sharp} = await import('sharp'))
} catch {
  console.error('缺少 sharp 依赖，请先执行：\n  npm install --no-save sharp && node scripts/compress-note-images.mjs')
  process.exit(1)
}

const args = new Set(process.argv.slice(2))
const cleanup = args.has('--cleanup')
const dryRun = args.has('--dry-run')
const directory = path.resolve(process.env.NOTE_IMAGE_DIR || '.note-images')

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  return `${(bytes / 1024).toFixed(1)} KB`
}

if (!existsSync(directory)) {
  console.log(`目录不存在，跳过：${directory}`)
  process.exit(0)
}

const files = (await readdir(directory)).filter((name) => /^[a-f0-9]{64}\.(png|jpg)$/i.test(name))
if (!files.length) {
  console.log('没有需要压缩的 PNG/JPG 图片。')
  process.exit(0)
}

const replacements = []
let totalBefore = 0
let totalAfter = 0

for (const oldName of files) {
  const oldPath = path.join(directory, oldName)
  const raw = await readFile(oldPath)
  const webp = await sharp(raw)
    .rotate()
    .resize({width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true})
    .webp({quality: 82})
    .toBuffer()

  if (webp.length >= raw.length) {
    console.log(`跳过（压缩后未变小）：${oldName} (${formatBytes(raw.length)})`)
    continue
  }

  const newName = createHash('sha256').update(webp).digest('hex') + '.webp'
  const ratio = Math.round((1 - webp.length / raw.length) * 100)
  console.log(`${oldName} (${formatBytes(raw.length)}) -> ${newName} (${formatBytes(webp.length)}, -${ratio}%)`)

  totalBefore += raw.length
  totalAfter += webp.length
  replacements.push({oldName, newName, oldPath, newPath: path.join(directory, newName), webp})
}

if (!replacements.length) {
  console.log('所有图片均已是较优体积，无需处理。')
  process.exit(0)
}

if (dryRun) {
  console.log(`\n[dry-run] 预计节省 ${formatBytes(totalBefore - totalAfter)}（${formatBytes(totalBefore)} -> ${formatBytes(totalAfter)}）`)
  process.exit(0)
}

for (const item of replacements) {
  await writeFile(item.newPath, item.webp, {flag: 'wx'}).catch((error) => {
    if (error.code !== 'EEXIST') throw error
  })
}

if (process.env.DB_NAME && process.env.DB_USER) {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  })
  try {
    await db.beginTransaction()
    for (const {oldName, newName} of replacements) {
      const oldUrl = `/api/note-images?file=${oldName}`
      const newUrl = `/api/note-images?file=${newName}`
      for (const table of ['projects', 'notes']) {
        await db.query(`UPDATE ${table} SET cover_url = REPLACE(cover_url, ?, ?) WHERE cover_url LIKE ?`, [oldUrl, newUrl, `%${oldUrl}%`])
        await db.query(`UPDATE ${table} SET content = REPLACE(content, ?, ?) WHERE content LIKE ?`, [oldUrl, newUrl, `%${oldUrl}%`])
      }
    }
    await db.commit()
    console.log('\n数据库图片链接已同步更新。')
  } catch (error) {
    await db.rollback()
    throw error
  } finally {
    await db.end()
  }
} else {
  console.log('\n未检测到数据库环境变量，仅生成了压缩后的 .webp 文件。')
}

if (cleanup) {
  for (const item of replacements) {
    await unlink(item.oldPath).catch(() => {})
  }
  console.log('已清理压缩前的旧图片文件。')
}

console.log(`\n完成！共处理 ${replacements.length} 张图片，总体积 ${formatBytes(totalBefore)} -> ${formatBytes(totalAfter)}（节省 ${formatBytes(totalBefore - totalAfter)}）。`)
