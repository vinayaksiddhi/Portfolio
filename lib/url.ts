export function isVercelBlobUrl(url: string | null | undefined): boolean {
  if (!url) return false
  if (url.startsWith('/api/blob?')) return Boolean(extractPrivateBlobPath(url))
  try {
    const parsed = new URL(url)
    return parsed.hostname.endsWith('.blob.vercel-storage.com')
  } catch {
    return false
  }
}

export function extractPrivateBlobPath(url: string | null | undefined): string | null {
  if (!url || !url.startsWith('/api/blob?')) return null
  try {
    const parsed = new URL(url, 'http://localhost')
    const p = parsed.searchParams.get('path')
    if (!p || !p.startsWith('portfolio/') || p.includes('..') || p.includes('\\')) return null
    return p
  } catch {
    return null
  }
}

export function isValidPortfolioBlobPath(pathname: string | null | undefined): pathname is string {
  return Boolean(
    pathname &&
      pathname.startsWith('portfolio/') &&
      !pathname.includes('..') &&
      !pathname.includes('\\') &&
      !pathname.startsWith('//')
  )
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)
}

export function formatDisplayCode(index: number): string {
  return String(index + 1).padStart(2, '0')
}
