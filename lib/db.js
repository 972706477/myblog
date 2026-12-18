import mysql from 'mysql2/promise'
import {resolveBaseSlug} from './route-slug.js'

// ============================================================================
// MySQL 数据库操作层
// 连接信息从环境变量读取（.env.local，见 .env.example）
// 这个文件只被 API 路由和 lib/data.js 使用，UI 不直接碰它
// ============================================================================

const config = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || '',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || '',
  // DATE/DATETIME 直接返回字符串（'2026-11-24'），避免 Date 对象转换麻烦
  dateStrings: true,
  charset: 'utf8mb4',
}

// 没有配数据库信息时返回 false（此时 lib/data.js 会走静态文件兜底）
// 占位符（“在这里填……”）和空值都视为未配置
export function isDbConfigured() {
  const values = [process.env.DB_HOST, process.env.DB_USER, process.env.DB_PASSWORD, process.env.DB_NAME]
  return values.every((v) => typeof v === 'string' && v.length > 0 && !v.startsWith('在这里填'))
}

let pool = null

function getPool() {
  if (!pool) {
    pool = mysql.createPool({...config, connectionLimit: 10, queueLimit: 0})
  }
  return pool
}

// ---- 行数据 → 前端用的对象 ----
function mapProject(row) {
  return {
    slug: row.slug,
    name: row.name,
    relatedNoteSlugs: relatedSlugs(row),
    tagline: row.tagline,
    year: row.year,
    status: row.status,
    stack: Array.isArray(row.stack) ? row.stack : JSON.parse(row.stack || '[]'),
    featured: Boolean(row.featured),
    icon: row.icon,
    demoUrl: row.demo_url,
    repoUrl: row.repo_url,
    content: row.content,
    coverUrl: row.cover_url || null,
  }
}

function mapNote(row) {
  return {
    slug: row.slug,
    title: row.title,
    relatedProjectSlugs: relatedSlugs(row),
    excerpt: row.excerpt,
    date: row.date,
    readingTime: Number(row.reading_time),
    tags: Array.isArray(row.tags) ? row.tags : JSON.parse(row.tags || '[]'),
    content: row.content,
    coverUrl: row.cover_url || null,
  }
}

function relatedSlugs(row) {
  const links = Array.isArray(row.related) ? row.related : JSON.parse(row.related ?? '[]')
  return links.sort((a, b) => a.position - b.position || a.slug.localeCompare(b.slug)).map(item => item.slug)
}

const projectSelect = `SELECT projects.*, (SELECT JSON_ARRAYAGG(JSON_OBJECT('slug', notes.slug, 'position', project_notes.position))
  FROM project_notes JOIN notes ON notes.id = project_notes.note_id WHERE project_id = projects.id) AS related FROM projects`
const noteQuery = columns => `SELECT ${columns}, (SELECT JSON_ARRAYAGG(JSON_OBJECT('slug', projects.slug, 'position', 0))
  FROM project_notes JOIN projects ON projects.id = project_notes.project_id WHERE note_id = notes.id) AS related FROM notes`

const noteSelect = noteQuery('notes.*')

export async function dbHomeProjects() {
  const [rows] = await getPool().query(
    'SELECT slug, name, tagline, year, status, stack, cover_url FROM projects ORDER BY featured DESC, id DESC'
  )
  return rows.map(mapProject)
}

export async function dbHomeNotes() {
  const [rows] = await getPool().query(
    noteQuery('slug, title, excerpt, date, reading_time, tags') + ' ORDER BY date DESC, id DESC'
  )
  return rows.map(mapNote)
}

async function saveRelations(connection, kind, id, slugs) {
  if (slugs === undefined) return
  if (!Array.isArray(slugs) || slugs.some(slug => typeof slug !== 'string')) throw new Error('关联选项无效')
  const selected = [...new Set(slugs)]
  const project = kind === 'project'
  const table = project ? 'notes' : 'projects'
  const owner = project ? 'project_id' : 'note_id'
  const other = project ? 'note_id' : 'project_id'
  const [rows] = selected.length
    ? await connection.query(`SELECT id, slug FROM ${table} WHERE slug IN (?)`, [selected])
    : [[]]
  const ids = new Map(rows.map(row => [row.slug, row.id]))
  if (selected.some(slug => !ids.has(slug))) throw new Error('关联内容已不存在，请重新选择')
  const selectedIds = selected.map(slug => ids.get(slug))
  await connection.query(
    `DELETE FROM project_notes WHERE ${owner} = ?` + (!project && selectedIds.length ? ` AND ${other} NOT IN (?)` : ''),
    !project && selectedIds.length ? [id, selectedIds] : [id],
  )
  for (const [position, target] of selectedIds.entries()) {
    if (project) {
      await connection.query('INSERT INTO project_notes (project_id, note_id, position) VALUES (?, ?, ?)', [id, target, position])
    } else {
      const [[row]] = await connection.query('SELECT COALESCE(MAX(position), -1) + 1 AS next_position FROM project_notes WHERE project_id = ?', [target])
      await connection.query('INSERT INTO project_notes (project_id, note_id, position) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE position = position', [target, id, row.next_position])
    }
  }
}

async function contentWrite(write, read) {
  const connection = await getPool().getConnection()
  let locked = false
  try {
    const [rows] = await connection.query("SELECT GET_LOCK(CONCAT(DATABASE(), ':project-pin'), 10) AS acquired")
    if (Number(rows[0].acquired) !== 1) throw new Error('内容正在保存，请稍后重试')
    locked = true
    await connection.beginTransaction()
    const slug = await write(connection)
    const saved = slug === null ? null : await read(slug, connection)
    await connection.commit()
    return saved
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    try { if (locked) await connection.query("SELECT RELEASE_LOCK(CONCAT(DATABASE(), ':project-pin'))") }
    finally { connection.release() }
  }
}

async function ensureUniqueSlug(connection, table, options) {
  const {slug: base, isCustom} = resolveBaseSlug(options)
  if (isCustom) return base

  let candidate = base
  let suffix = 2
  while (true) {
    const [rows] = await connection.query(`SELECT 1 FROM ${table} WHERE slug = ? LIMIT 1`, [candidate])
    if (!rows.length) return candidate
    const suffixText = `-${suffix}`
    candidate = `${base.slice(0, 128 - suffixText.length).replace(/-+$/g, '')}${suffixText}`
    suffix += 1
  }
}

// ---- 项目 ----
export async function dbGetProjects() {
  const [rows] = await getPool().query(projectSelect + ' ORDER BY featured DESC, id DESC')
  return rows.map(mapProject)
}

export async function dbGetProject(slug, connection = getPool()) {
  const [rows] = await connection.query(projectSelect + ' WHERE projects.slug = ?', [slug])
  return rows[0] ? mapProject(rows[0]) : null
}

export async function dbCreateProject(data) {
  return contentWrite(async connection => {
    const slug = await ensureUniqueSlug(connection, 'projects', {
      slug: data.slug,
      fallbackText: data.name,
      fallbackPrefix: 'project',
    })
    const [inserted] = await connection.query(
      `INSERT INTO projects (slug, name, tagline, year, status, stack, featured, icon, demo_url, repo_url, content, cover_url)
       VALUES (?, ?, ?, ?, ?, CAST(? AS JSON), ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        data.name,
        data.tagline ?? '',
        data.year ?? '',
        data.status ?? '进行中',
        JSON.stringify(data.stack ?? []),
        data.featured ? 1 : 0,
        data.icon ?? 'wrench',
        data.demoUrl || null,
        data.repoUrl || null,
        data.content ?? '',
        data.coverUrl || null,
      ],
    )
    if (data.featured) await connection.query('UPDATE projects SET featured = 0 WHERE slug <> ?', [slug])
    await saveRelations(connection, 'project', inserted.insertId, data.relatedNoteSlugs)
    return slug
  }, dbGetProject)
}

export async function dbUpdateProject(slug, data) {
  return contentWrite(async connection => {
    const [existing] = await connection.query('SELECT id FROM projects WHERE slug = ?', [slug])
    if (!existing.length) return null
    await connection.query(
      `UPDATE projects SET
         name = ?, tagline = ?, year = ?, status = ?, stack = CAST(? AS JSON),
         featured = ?, icon = ?, demo_url = ?, repo_url = ?, content = ?, cover_url = ?
       WHERE slug = ?`,
      [
        data.name,
        data.tagline ?? '',
        data.year ?? '',
        data.status ?? '进行中',
        JSON.stringify(data.stack ?? []),
        data.featured ? 1 : 0,
        data.icon ?? 'wrench',
        data.demoUrl || null,
        data.repoUrl || null,
        data.content ?? '',
        data.coverUrl || null,
        slug,
      ],
    )
    if (data.featured) await connection.query('UPDATE projects SET featured = 0 WHERE slug <> ?', [slug])
    await saveRelations(connection, 'project', existing[0].id, data.relatedNoteSlugs)
    return slug
  }, dbGetProject)
}

export async function dbDeleteProject(slug) {
  const [result] = await getPool().query('DELETE FROM projects WHERE slug = ?', [slug])
  return result.affectedRows > 0
}

// ---- 笔记 ----
export async function dbGetNotes() {
  const [rows] = await getPool().query(noteSelect + ' ORDER BY date DESC, id DESC')
  return rows.map(mapNote)
}

export async function dbGetNote(slug, connection = getPool()) {
  const [rows] = await connection.query(noteSelect + ' WHERE notes.slug = ?', [slug])
  return rows[0] ? mapNote(rows[0]) : null
}

function normalizeNoteDate(value) {
  const raw = String(value ?? '').trim()
  if (!raw) return new Date().toISOString().slice(0, 10)
  const match = raw.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s].*)?$/)
  if (!match) {
    throw new Error('发布日期格式应为 YYYY-MM-DD，例如 2026-12-18')
  }
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const check = new Date(Date.UTC(year, month - 1, day))
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day
  ) {
    throw new Error('发布日期无效，请检查年月日是否正确')
  }
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export async function dbCreateNote(data) {
  return contentWrite(async connection => {
    const slug = await ensureUniqueSlug(connection, 'notes', {
      slug: data.slug,
      fallbackText: data.title,
      fallbackPrefix: 'note',
    })
    const date = normalizeNoteDate(data.date)
    const [inserted] = await connection.query(
      `INSERT INTO notes (slug, title, excerpt, date, reading_time, tags, content, cover_url)
       VALUES (?, ?, ?, ?, ?, CAST(? AS JSON), ?, ?)`,
      [
        slug,
        data.title,
        data.excerpt ?? '',
        date,
        Number(data.readingTime) || 3,
        JSON.stringify(data.tags ?? []),
        data.content ?? '',
        data.coverUrl || null,
      ],
    )
    await saveRelations(connection, 'note', inserted.insertId, data.relatedProjectSlugs)
    return slug
  }, dbGetNote)
}

export async function dbUpdateNote(slug, data) {
  return contentWrite(async connection => {
    const [existing] = await connection.query('SELECT id FROM notes WHERE slug = ?', [slug])
    if (!existing.length) return null
    const date = normalizeNoteDate(data.date)
    await connection.query(
      `UPDATE notes SET
         title = ?, excerpt = ?, date = ?, reading_time = ?, tags = CAST(? AS JSON), content = ?, cover_url = ?
       WHERE slug = ?`,
      [
        data.title,
        data.excerpt ?? '',
        date,
        Number(data.readingTime) || 3,
        JSON.stringify(data.tags ?? []),
        data.content ?? '',
        data.coverUrl || null,
        slug,
      ],
    )
    await saveRelations(connection, 'note', existing[0].id, data.relatedProjectSlugs)
    return slug
  }, dbGetNote)
}

export async function dbDeleteNote(slug) {
  const [result] = await getPool().query('DELETE FROM notes WHERE slug = ?', [slug])
  return result.affectedRows > 0
}

// ---- 站点设置 ----
export async function dbGetSettings() {
  const [rows] = await getPool().query('SELECT * FROM site_settings WHERE id = 1')
  if (!rows[0]) return null
  return {
    siteTitle: rows[0].site_title,
    authorName: rows[0].author_name,
    authorBio: rows[0].author_bio,
  }
}

export async function dbSaveSettings(data) {
  await getPool().query(
    `INSERT INTO site_settings (id, site_title, author_name, author_bio)
     VALUES (1, ?, ?, ?)
     ON DUPLICATE KEY UPDATE site_title = VALUES(site_title), author_name = VALUES(author_name), author_bio = VALUES(author_bio)`,
    [data.siteTitle, data.authorName, data.authorBio],
  )
  return dbGetSettings()
}
