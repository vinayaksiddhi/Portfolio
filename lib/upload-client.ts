'use client'

import { put } from '@vercel/blob/client'
import {
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_IMAGE_UPLOAD_MB,
  MULTIPART_THRESHOLD_BYTES,
  buildPortfolioBlobPath,
  isNonBrowserNativePhotoFormat,
  isSupportedImageFile,
  resolveImageContentType,
  type UploadFolder,
} from './upload-config'

export interface UploadImageResult {
  url: string
  pathname: string
  contentType: string
  access: 'private' | 'public'
  previewWarning?: string
}

async function fetchClientUploadToken(
  pathname: string,
  multipart: boolean
): Promise<string> {
  const res = await fetch('/api/upload/client', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      type: 'blob.generate-client-token',
      payload: {
        pathname,
        clientPayload: null,
        multipart,
      },
    }),
  })

  let data: { clientToken?: string; error?: string } | null = null
  try {
    data = (await res.json()) as { clientToken?: string; error?: string }
  } catch {
    data = null
  }

  if (!res.ok) {
    throw new Error(data?.error || `Upload authorization failed (HTTP ${res.status}).`)
  }

  if (!data?.clientToken) {
    throw new Error('Server did not return a Vercel Blob upload token.')
  }

  return data.clientToken
}

export async function uploadImageToBlob(
  file: File,
  folder: UploadFolder,
  onProgress?: (percentage: number) => void
): Promise<UploadImageResult> {
  if (!isSupportedImageFile(file)) {
    throw new Error(
      'Unsupported file type. Upload a photo or camera image (JPG, JPEG, PNG, WebP, AVIF, GIF, HEIC, HEIF, TIFF, BMP, DNG, CR2, CR3, NEF, ARW, etc.).'
    )
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error(
      `${file.name}: ${Math.ceil(file.size / (1024 * 1024))} MB exceeds the ${MAX_IMAGE_UPLOAD_MB} MB limit.`
    )
  }

  const contentType = resolveImageContentType(file)
  const pathname = buildPortfolioBlobPath(folder, file.name, contentType)
  const multipart = file.size > MULTIPART_THRESHOLD_BYTES
  const previewWarning = isNonBrowserNativePhotoFormat(pathname)
    ? 'Uploaded! Note: RAW/HEIC/TIFF files may not preview in all browsers — use JPG/WebP for universal web display.'
    : undefined

  const clientToken = await fetchClientUploadToken(pathname, multipart)

  const runDirectUpload = async (access: 'private' | 'public') =>
    put(pathname, file, {
      access,
      token: clientToken,
      contentType,
      multipart,
      onUploadProgress: onProgress
        ? (event) => onProgress(Math.min(100, Math.round(event.percentage)))
        : undefined,
    })

  try {
    const blob = await runDirectUpload('private')
    return {
      url: `/api/blob?path=${encodeURIComponent(blob.pathname)}`,
      pathname: blob.pathname,
      contentType: blob.contentType || contentType,
      access: 'private',
      previewWarning,
    }
  } catch (privateErr) {
    const msg = privateErr instanceof Error ? privateErr.message.toLowerCase() : ''
    if (msg.includes('public') && msg.includes('store')) {
      const blob = await runDirectUpload('public')
      return {
        url: blob.url,
        pathname: blob.pathname,
        contentType: blob.contentType || contentType,
        access: 'public',
        previewWarning,
      }
    }
    throw privateErr
  }
}
