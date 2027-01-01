export const MAX_IMAGE_UPLOAD_MB = 30
export const MAX_IMAGE_UPLOAD_BYTES = MAX_IMAGE_UPLOAD_MB * 1024 * 1024 // 30 MB
export const MULTIPART_THRESHOLD_BYTES = 5 * 1024 * 1024 // Use multipart above 5 MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
] as const

export const ALLOWED_IMAGE_MIME_SET = new Set<string>(ALLOWED_IMAGE_MIME_TYPES)

export const ALLOWED_UPLOAD_FOLDERS = [
  'projects',
  'gallery',
  'certifications',
  'achievements',
  'beyond',
  'journal-photos',
  'journal-albums',
  'journal-travel',
  'journal-blogs',
  'journal-life',
  'journal-recaps',
] as const

export type UploadFolder = (typeof ALLOWED_UPLOAD_FOLDERS)[number]

const ALLOWED_UPLOAD_FOLDER_SET = new Set<string>(ALLOWED_UPLOAD_FOLDERS)

export function normalizeUploadFolder(raw: string | null | undefined): UploadFolder {
  if (raw && ALLOWED_UPLOAD_FOLDER_SET.has(raw)) {
    return raw as UploadFolder
  }
  return 'projects'
}

export function sanitizeUploadFileName(name: string): string {
  const base = name.replace(/\.[^.]+$/, '')
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  return cleaned || 'asset'
}

export function buildPortfolioBlobPath(folder: UploadFolder, fileName: string): string {
  const ext = fileName.includes('.') ? fileName.split('.').pop()?.toLowerCase() : 'jpg'
  const safeExt = ext && /^[a-z0-9]{2,5}$/.test(ext) ? ext : 'jpg'
  return `portfolio/${folder}/${sanitizeUploadFileName(fileName)}.${safeExt}`
}

export function isAllowedPortfolioUploadPath(pathname: string): boolean {
  if (!pathname || pathname.includes('..') || pathname.includes('\\') || pathname.startsWith('//')) {
    return false
  }
  const parts = pathname.split('/')
  if (parts.length !== 3) return false
  const [root, folder, file] = parts
  if (root !== 'portfolio' || !ALLOWED_UPLOAD_FOLDER_SET.has(folder)) return false
  return /^[a-z0-9][a-z0-9-_.]*\.[a-z0-9]{2,5}$/i.test(file)
}
