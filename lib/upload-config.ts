export const MAX_IMAGE_UPLOAD_MB = 30
export const MAX_IMAGE_UPLOAD_BYTES = MAX_IMAGE_UPLOAD_MB * 1024 * 1024 // 30 MB
export const MULTIPART_THRESHOLD_BYTES = 5 * 1024 * 1024 // Use multipart above 5 MB

/**
 * Comprehensive photo & camera extension allowlist:
 * - Standard web formats (JPG, JPEG, PNG, WebP, AVIF, GIF, BMP, ICO, APNG)
 * - Phone / HDR / Next-gen camera formats (HEIC, HEIF, HIF, JXL, JP2)
 * - Archival / lossless formats (TIFF, TIF, TGA, PSD, EXR, HDR)
 * - DSLR / mirrorless / camera RAW formats (DNG, CR2, CR3, NEF, ARW, RAF, ORF, RW2, PEF, SRW, etc.)
 *
 * SVG is intentionally excluded from photo uploads to prevent executable XML content.
 */
export const ALLOWED_IMAGE_EXTENSIONS = [
  // Standard web & raster
  'jpg',
  'jpeg',
  'jpe',
  'jfif',
  'pjpeg',
  'pjp',
  'png',
  'apng',
  'webp',
  'avif',
  'gif',
  'bmp',
  'dib',
  'ico',
  'cur',
  // Phone & next-gen
  'heic',
  'heif',
  'heics',
  'heifs',
  'hif',
  'jxl',
  'jp2',
  'j2k',
  'jpf',
  'jpx',
  'jpm',
  'mj2',
  // Archival / studio
  'tif',
  'tiff',
  'tga',
  'psd',
  'exr',
  'hdr',
  // Camera RAW
  'dng',
  'raw',
  'cr2',
  'cr3',
  'crw',
  'nef',
  'nrw',
  'arw',
  'srf',
  'sr2',
  'raf',
  'orf',
  'ori',
  'rw2',
  'rwl',
  'pef',
  'ptx',
  'srw',
  '3fr',
  'fff',
  'erf',
  'kdc',
  'dcr',
  'k25',
  'mos',
  'mrw',
  'x3f',
  'iiq',
  'mef',
  'bay',
  'cap',
  'cs1',
  'mdc',
  'pxn',
  'r3d',
  'rwz',
] as const

export const ALLOWED_IMAGE_EXTENSION_SET = new Set<string>(ALLOWED_IMAGE_EXTENSIONS)

export const IMAGE_EXTENSION_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  jpe: 'image/jpeg',
  jfif: 'image/jpeg',
  pjpeg: 'image/jpeg',
  pjp: 'image/jpeg',
  png: 'image/png',
  apng: 'image/apng',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  bmp: 'image/bmp',
  dib: 'image/bmp',
  ico: 'image/x-icon',
  cur: 'image/x-icon',
  heic: 'image/heic',
  heif: 'image/heif',
  heics: 'image/heic-sequence',
  heifs: 'image/heif-sequence',
  hif: 'image/heif',
  jxl: 'image/jxl',
  jp2: 'image/jp2',
  j2k: 'image/jp2',
  jpf: 'image/jpx',
  jpx: 'image/jpx',
  jpm: 'image/jpm',
  mj2: 'video/mj2',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  tga: 'image/x-tga',
  psd: 'image/vnd.adobe.photoshop',
  exr: 'image/x-exr',
  hdr: 'image/vnd.radiance',
  dng: 'image/x-adobe-dng',
  raw: 'application/octet-stream',
  cr2: 'image/x-canon-cr2',
  cr3: 'image/x-canon-cr3',
  crw: 'image/x-canon-crw',
  nef: 'image/x-nikon-nef',
  nrw: 'image/x-nikon-nrw',
  arw: 'image/x-sony-arw',
  srf: 'image/x-sony-srf',
  sr2: 'image/x-sony-sr2',
  raf: 'image/x-fuji-raf',
  orf: 'image/x-olympus-orf',
  ori: 'image/x-olympus-orf',
  rw2: 'image/x-panasonic-rw2',
  rwl: 'image/x-panasonic-rwl',
  pef: 'image/x-pentax-pef',
  ptx: 'image/x-pentax-pef',
  srw: 'image/x-samsung-srw',
  '3fr': 'image/x-hasselblad-3fr',
  fff: 'image/x-hasselblad-fff',
  erf: 'image/x-epson-erf',
  kdc: 'image/x-kodak-kdc',
  dcr: 'image/x-kodak-dcr',
  k25: 'image/x-kodak-k25',
  mos: 'image/x-leaf-mos',
  mrw: 'image/x-minolta-mrw',
  x3f: 'image/x-sigma-x3f',
}

/**
 * Used by Vercel Blob client-token generation.
 * Includes `image/*` plus `application/octet-stream` because browsers often report
 * empty or generic MIME types for HEIC/HEIF and camera RAW files.
 */
export const BLOB_ALLOWED_CONTENT_TYPES = ['image/*', 'application/octet-stream'] as const

/**
 * Used by `<input type="file" accept={...} />` so OS pickers show every camera/photo format.
 */
export const IMAGE_FILE_INPUT_ACCEPT = [
  'image/*',
  ...ALLOWED_IMAGE_EXTENSIONS.map((ext) => `.${ext}`),
].join(',')

const NON_NATIVE_PREVIEW_EXTENSIONS = new Set([
  'heic',
  'heif',
  'heics',
  'heifs',
  'hif',
  'tif',
  'tiff',
  'tga',
  'psd',
  'exr',
  'hdr',
  'dng',
  'raw',
  'cr2',
  'cr3',
  'crw',
  'nef',
  'nrw',
  'arw',
  'srf',
  'sr2',
  'raf',
  'orf',
  'ori',
  'rw2',
  'rwl',
  'pef',
  'ptx',
  'srw',
  '3fr',
  'fff',
  'erf',
  'kdc',
  'dcr',
  'k25',
  'mos',
  'mrw',
  'x3f',
  'iiq',
  'mef',
  'bay',
  'cap',
  'cs1',
  'mdc',
  'pxn',
  'r3d',
  'rwz',
])

export function getFileExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.')
  if (idx <= 0 || idx === fileName.length - 1) return ''
  return fileName.slice(idx + 1).toLowerCase()
}

export function isSupportedImageFile(file: { name: string; type: string }): boolean {
  const mime = (file.type || '').toLowerCase().trim()
  if (mime === 'image/svg+xml') return false

  const ext = getFileExtension(file.name)
  if (ext && ALLOWED_IMAGE_EXTENSION_SET.has(ext)) return true

  return mime.startsWith('image/')
}

export function resolveImageContentType(file: { name: string; type: string }): string {
  const mime = (file.type || '').toLowerCase().trim()
  if (mime && mime !== 'application/octet-stream' && mime.startsWith('image/') && mime !== 'image/svg+xml') {
    return mime
  }
  const ext = getFileExtension(file.name)
  if (ext && IMAGE_EXTENSION_TO_MIME[ext]) {
    return IMAGE_EXTENSION_TO_MIME[ext]
  }
  return 'application/octet-stream'
}

export function isNonBrowserNativePhotoFormat(fileName: string): boolean {
  const ext = getFileExtension(fileName)
  return Boolean(ext && NON_NATIVE_PREVIEW_EXTENSIONS.has(ext))
}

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
    .replace(/^[-_]+|[-_]+$/g, '')
    .slice(0, 60)
  return cleaned || 'asset'
}

export function buildPortfolioBlobPath(folder: UploadFolder, fileName: string, contentType?: string): string {
  let ext = getFileExtension(fileName)
  if (!ext || !ALLOWED_IMAGE_EXTENSION_SET.has(ext)) {
    // Fallback extension derived from MIME type if camera/clipboard file had no extension
    const mime = (contentType || '').toLowerCase()
    if (mime === 'image/png') ext = 'png'
    else if (mime === 'image/webp') ext = 'webp'
    else if (mime === 'image/avif') ext = 'avif'
    else if (mime === 'image/gif') ext = 'gif'
    else if (mime === 'image/heic') ext = 'heic'
    else if (mime === 'image/heif') ext = 'heif'
    else if (mime === 'image/tiff') ext = 'tiff'
    else if (mime === 'image/bmp') ext = 'bmp'
    else ext = 'jpg'
  }
  return `portfolio/${folder}/${sanitizeUploadFileName(fileName)}.${ext}`
}

export function isAllowedPortfolioUploadPath(pathname: string): boolean {
  if (!pathname || pathname.includes('..') || pathname.includes('\\') || pathname.startsWith('//')) {
    return false
  }
  const parts = pathname.split('/')
  if (parts.length !== 3) return false
  const [root, folder, file] = parts
  if (root !== 'portfolio' || !ALLOWED_UPLOAD_FOLDER_SET.has(folder)) return false
  if (!/^[a-z0-9_][a-z0-9-_.]*\.[a-z0-9]{2,6}$/i.test(file)) return false
  const ext = getFileExtension(file)
  return ALLOWED_IMAGE_EXTENSION_SET.has(ext)
}
