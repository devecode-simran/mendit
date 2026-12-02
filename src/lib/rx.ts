import { findSubstitutes } from './substitutions'
import type { Medicine } from '../types'

export const MAX_RX_BYTES = 5 * 1024 * 1024
export const RX_TYPES = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']

export function isAllowedRxFile(file: File): boolean {
  return RX_TYPES.includes(file.type) || /\.(jpe?g|png|pdf)$/i.test(file.name)
}

export function validateRxFile(file: File): string | null {
  if (!isAllowedRxFile(file)) return 'Please upload a JPG, PNG or PDF file.'
  if (file.type === 'application/pdf' && file.size > MAX_RX_BYTES) return 'PDF must be under 5 MB.'
  if (file.size > 20 * 1024 * 1024) return 'File is too large (max 20 MB before compression).'
  return null
}

export async function compressImage(file: File, maxBytes = MAX_RX_BYTES): Promise<File> {
  if (!file.type.startsWith('image/') || typeof createImageBitmap === 'undefined') return file

  const bitmap = await createImageBitmap(file)
  const maxEdge = 1600
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return file
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  let quality = 0.82
  let blob: Blob | null = null
  while (quality >= 0.5) {
    blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
    if (!blob || blob.size <= maxBytes) break
    quality -= 0.12
  }
  if (!blob) return file
  if (blob.size > maxBytes) {
    throw new Error('Image is still over 5 MB after compression. Try a smaller photo.')
  }
  return new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg', lastModified: Date.now() })
}

export async function prepareRxFile(file: File): Promise<File> {
  const error = validateRxFile(file)
  if (error) throw new Error(error)
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) return file
  if (file.size <= MAX_RX_BYTES) return file
  return compressImage(file)
}

export function previewUrlFor(file: File): string | null {
  if (file.type.startsWith('image/')) return URL.createObjectURL(file)
  return null
}

const OCR_TARGETS: { generic: string; dose: string }[] = [
  { generic: 'paracetamol', dose: '650mg' },
  { generic: 'azithromycin', dose: '500mg' },
  { generic: 'pantoprazole sodium', dose: '40mg' },
]

export async function simulateOcr(catalogue: Medicine[]): Promise<Medicine[]> {
  await new Promise((resolve) => window.setTimeout(resolve, 1200))
  const found: Medicine[] = []
  for (const target of OCR_TARGETS) {
    const match = catalogue.find(
      (item) =>
        item.generic_name.toLowerCase() === target.generic &&
        item.dosage.toLowerCase().replace(/\s+/g, '') === target.dose &&
        item.stock > 0,
    )
    if (match) {
      found.push(match)
      continue
    }
    const oos = catalogue.find(
      (item) =>
        item.generic_name.toLowerCase() === target.generic &&
        item.dosage.toLowerCase().replace(/\s+/g, '') === target.dose,
    )
    const alt = oos ? findSubstitutes(oos, catalogue)[0] : undefined
    if (alt) found.push(alt)
  }
  return found
}
