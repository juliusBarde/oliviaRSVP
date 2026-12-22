export function resolvePublicAssetUrl(url: string, base: string): string {
  if (url.startsWith('/') && !url.startsWith('//')) {
    return `${base}${url.slice(1)}`
  }
  return url
}
