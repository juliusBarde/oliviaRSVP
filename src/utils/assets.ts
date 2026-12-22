export function resolvePublicAssetUrl(url: string, base: string): string {
  if (url.startsWith('/') && !url.startsWith('//')) {
    return `${base}${url.slice(1)}`
  }
  return url
}

export function createImagePreload(url: string, base: string) {
  if (!url) return []

  return [{
    tag: 'link',
    injectTo: 'head-prepend' as const,
    attrs: {
      rel: 'preload',
      as: 'image',
      href: resolvePublicAssetUrl(url, base),
      fetchpriority: 'high',
    },
  }]
}
