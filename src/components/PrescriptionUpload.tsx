import { Camera, FileText, Upload, X } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import { validateRxFile } from '../lib/rx'
import { Button } from './Button'

type Props = {
  filename?: string | null
  previewUrl?: string | null
  busy?: boolean
  onFile: (file: File) => void
  onRemove: () => void
}

export function PrescriptionUpload({ filename, previewUrl, busy, onFile, onRemove }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function accept(file: File) {
    const message = validateRxFile(file)
    if (message) {
      setError(message)
      return
    }
    setError(null)
    onFile(file)
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) accept(file)
  }

  if (filename) {
    return (
      <div className="rounded-3xl border border-emerald-100 bg-emerald-50/60 p-5">
        <p className="text-sm font-bold text-emerald-800">✓ Prescription on file</p>
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white px-3 py-3">
          {previewUrl ? (
            <img src={previewUrl} alt="Prescription preview" className="h-14 w-14 rounded-xl object-cover" />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-mint text-teal">
              <FileText className="h-6 w-6" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-navy">{filename}</p>
            <p className="text-[11px] text-muted">JPG / PNG / PDF · under 5 MB</p>
          </div>
          <button type="button" onClick={onRemove} className="inline-flex items-center gap-1 text-sm font-semibold text-rose-500">
            <X className="h-4 w-4" />
            Remove
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-10 text-center transition ${
          dragOver ? 'border-teal bg-mint' : 'border-slate-200 bg-white hover:border-teal/40'
        } ${busy ? 'pointer-events-none opacity-70' : ''}`}
        onClick={() => inputRef.current?.click()}
      >
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-teal">
          <Upload className="h-6 w-6" />
        </div>
        <p className="font-bold text-navy">Drop Rx photo or PDF</p>
        <p className="mt-1 text-sm text-muted">JPG, PNG or PDF · max 5 MB</p>
        <div className="mt-4 flex gap-2">
          <Button type="button" className="pointer-events-none" variant="outline" size="sm">
            Browse files
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              cameraRef.current?.click()
            }}
          >
            <Camera className="h-4 w-4" /> Camera
          </Button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) accept(file)
            e.target.value = ''
          }}
        />
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) accept(file)
            e.target.value = ''
          }}
        />
      </div>
      {error && <p className="mt-3 text-sm font-medium text-rose-600">{error}</p>}
    </div>
  )
}
