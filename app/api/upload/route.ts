import { put, del } from '@vercel/blob'
import { getAdminSession } from '@/lib/auth-guard'
import { extractPrivateBlobPath, isVercelBlobUrl } from '@/lib/url'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
])

const ALLOWED_FOLDERS = new Set([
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
])

const deleteBodySchema = z.object({
  url: z.string().min(1),
})

function sanitizeFileName(name: string): string {
  const base = name.replace(/\.[^.]+$/, '')
  const cleaned = base.toLowerCase().replace(/[^a-z0-9-_]+/g, '-').slice(0, 60)
  return cleaned || 'asset'
}

export async function POST(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim()
  if (!token) {
    return Response.json(
      { error: 'BLOB_READ_WRITE_TOKEN is not configured on the server.' },
      { status: 503 }
    )
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file')
    const rawFolder = String(formData.get('folder') || 'projects')
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'projects'

    if (!(file instanceof File)) {
      return Response.json({ error: 'No image file provided.' }, { status: 400 })
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return Response.json(
        { error: 'Unsupported file type. Upload JPEG, PNG, WebP, AVIF, or GIF.' },
        { status: 400 }
      )
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
      return Response.json(
        { error: 'File must be between 1 byte and 5 MB.' },
        { status: 400 }
      )
    }

    const ext = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() : 'jpg'
    const safeExt = ext && /^[a-z0-9]{2,5}$/.test(ext) ? ext : 'jpg'
    const pathname = `portfolio/${folder}/${sanitizeFileName(file.name)}.${safeExt}`
    const buffer = Buffer.from(await file.arrayBuffer())

    try {
      // Support private Vercel Blob stores (default on new stores) via authenticated proxy route
      const blob = await put(pathname, buffer, {
        access: 'private',
        addRandomSuffix: true,
        contentType: file.type,
        token,
      })

      return Response.json({
        url: `/api/blob?path=${encodeURIComponent(blob.pathname)}`,
        pathname: blob.pathname,
        contentType: blob.contentType,
        access: 'private',
      })
    } catch (privateErr) {
      const msg = privateErr instanceof Error ? privateErr.message.toLowerCase() : ''
      // If the configured store is public-only, seamlessly fall back to public access
      if (msg.includes('public') && msg.includes('store')) {
        const blob = await put(pathname, buffer, {
          access: 'public',
          addRandomSuffix: true,
          contentType: file.type,
          token,
        })
        return Response.json({
          url: blob.url,
          pathname: blob.pathname,
          contentType: blob.contentType,
          access: 'public',
        })
      }
      throw privateErr
    }
  } catch (err) {
    console.error('Blob upload error:', err)
    const detail = err instanceof Error ? err.message : 'Upload failed.'
    return Response.json(
      { error: `Upload failed: ${detail}` },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim()
  if (!token) {
    return Response.json(
      { error: 'BLOB_READ_WRITE_TOKEN is not configured on the server.' },
      { status: 503 }
    )
  }

  try {
    const body = await request.json()
    const parsed = deleteBodySchema.safeParse(body)
    if (!parsed.success) {
      return Response.json({ error: 'Invalid blob URL.' }, { status: 400 })
    }

    if (!isVercelBlobUrl(parsed.data.url)) {
      return Response.json({ deleted: false, reason: 'Non-blob asset preserved.' })
    }

    const privatePath = extractPrivateBlobPath(parsed.data.url)
    await del(privatePath || parsed.data.url, { token })
    return Response.json({ deleted: true })
  } catch (err) {
    console.error('Blob delete error:', err)
    return Response.json({ error: 'Could not delete blob asset.' }, { status: 500 })
  }
}
