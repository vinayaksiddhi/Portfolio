import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { getAdminSession } from '@/lib/auth-guard'
import {
  BLOB_ALLOWED_CONTENT_TYPES,
  MAX_IMAGE_UPLOAD_BYTES,
  isAllowedPortfolioUploadPath,
} from '@/lib/upload-config'

export const dynamic = 'force-dynamic'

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
    const body = (await request.json()) as HandleUploadBody

    if (body?.type !== 'blob.generate-client-token') {
      return Response.json({ error: 'Unsupported upload event.' }, { status: 400 })
    }

    const jsonResponse = await handleUpload({
      token,
      request,
      body,
      onBeforeGenerateToken: async (pathname) => {
        if (!isAllowedPortfolioUploadPath(pathname)) {
          throw new Error('Invalid upload destination path or unsupported file extension.')
        }

        return {
          allowedContentTypes: [...BLOB_ALLOWED_CONTENT_TYPES],
          maximumSizeInBytes: MAX_IMAGE_UPLOAD_BYTES,
          addRandomSuffix: true,
          validUntil: Date.now() + 10 * 60 * 1000, // 10 minutes
        }
      },
    })

    return Response.json(jsonResponse)
  } catch (err) {
    console.error('Blob client token error:', err)
    const detail = err instanceof Error ? err.message : 'Could not authorize upload.'
    return Response.json({ error: detail }, { status: 400 })
  }
}
