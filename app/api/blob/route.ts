import { get } from '@vercel/blob'
import { isValidPortfolioBlobPath } from '@/lib/url'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const pathname = searchParams.get('path')

  if (!isValidPortfolioBlobPath(pathname)) {
    return new Response('Invalid asset path', { status: 400 })
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
    return new Response('Storage not configured', { status: 503 })
  }

  try {
    const result = await get(pathname, {
      access: 'private',
      token: process.env.BLOB_READ_WRITE_TOKEN,
    })

    if (!result || result.statusCode !== 200 || !result.stream) {
      return new Response('Not found', { status: 404 })
    }

    return new Response(result.stream, {
      status: 200,
      headers: {
        'Content-Type': result.blob.contentType || 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    })
  } catch (err) {
    console.error('Private blob read error:', err)
    return new Response('Asset unavailable', { status: 404 })
  }
}
