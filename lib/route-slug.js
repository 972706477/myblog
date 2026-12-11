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
