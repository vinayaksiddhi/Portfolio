'use client'

import { upload } from '@vercel/blob/client'
import {
  ALLOWED_IMAGE_MIME_SET,
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_IMAGE_UPLOAD_MB,
  MULTIPART_THRESHOLD_BYTES,
  buildPortfolioBlobPath,
  type UploadFolder,
} from './upload-config'

export interface UploadImageResult {
  url: string
  pathname: string
  contentType: string
  access: 'private' | 'public'
}

export async function uploadImageToBlob(
  file: File,
  folder: UploadFolder,
  onProgress?: (percentage: number) => void
): Promise<UploadImageResult> {
  if (!ALLOWED_IMAGE_MIME_SET.has(file.type)) {
    throw new Error('Unsupported file type. Use JPEG, PNG, WebP, AVIF, or GIF.')
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error(`Image must be between 1 byte and ${MAX_IMAGE_UPLOAD_MB} MB.`)
  }

  const pathname = buildPortfolioBlobPath(folder, file.name)
  const multipart = file.size > MULTIPART_THRESHOLD_BYTES

  const runDirectUpload = async (access: 'private' | 'public') =>
    upload(pathname, file, {
      access,
      handleUploadUrl: '/api/upload/client',
      contentType: file.type,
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
      contentType: blob.contentType,
      access: 'private',
    }
  } catch (privateErr) {
    const msg = privateErr instanceof Error ? privateErr.message.toLowerCase() : ''
    if (msg.includes('public') && msg.includes('store')) {
      const blob = await runDirectUpload('public')
      return {
        url: blob.url,
        pathname: blob.pathname,
        contentType: blob.contentType,
        access: 'public',
      }
    }
    throw privateErr
  }
}
