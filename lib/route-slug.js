const MAX_SLUG_LENGTH = 100
const RESERVED_SLUGS = new Set(['new'])

// Some reverse proxies leave percent-encoded characters in Next.js route params.
export function decodeRouteSlug(slug) {
  try {
    return decodeURIComponent(slug)
  } catch {
    return slug
  }
}

export function findRouteSlugIndex(items, slug) {
  const exactIndex = items.findIndex(item => item.slug === slug)
  if (exactIndex >= 0) return exactIndex
  const decoded = decodeRouteSlug(slug)
  return decoded === slug ? -1 : items.findIndex(item => item.slug === decoded)
}

export function slugify(text) {
  return String(text ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, '')
}

export function resolveBaseSlug({slug, fallbackText, fallbackPrefix = 'item'}) {
  const rawSlug = String(slug ?? '').trim()
  if (rawSlug) {
    const normalized = slugify(rawSlug)
    if (!normalized) {
      throw new Error('网址后缀至少需要包含字母、数字或中文')
    }
    if (RESERVED_SLUGS.has(normalized)) {
      throw new Error(`网址后缀不能为保留字 "${normalized}"，请换一个`)
    }
    return {slug: normalized, isCustom: true}
  }

  const generated = slugify(fallbackText)
  if (generated && !RESERVED_SLUGS.has(generated)) {
    return {slug: generated, isCustom: false}
  }

  return {slug: `${fallbackPrefix}-${Date.now().toString(36)}`, isCustom: false}
}
