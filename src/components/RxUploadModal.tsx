import { LoaderCircle, Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useToast } from '../context/ToastContext'
import { useUser } from '../context/UserContext'
import { MOCK_MEDICINES } from '../data/mock'
import { prepareRxFile, previewUrlFor, simulateOcr } from '../lib/rx'
import { applyZoneToCatalogue } from '../lib/zones'
import { getMedicines, requestDoctorCallback, uploadPrescription } from '../services/api'
import { track } from '../store/analytics'
import { useCart } from '../store/cartStore'
import { usePharmacyUi } from '../store/pharmacyUi'
import type { Medicine } from '../types'
import { Button } from './Button'
import { PrescriptionUpload } from './PrescriptionUpload'

export function RxUploadModal() {
  const { rxOpen, closeRx } = usePharmacyUi()
  const { prescription, setPrescription, doctorCallback, requestCallback, zone } = useUser()
  const { addItem } = useCart()
  const { push } = useToast()
  const [busy, setBusy] = useState(false)
  const [ocr, setOcr] = useState<'idle' | 'reading' | 'done'>('idle')
  const [suggestions, setSuggestions] = useState<Medicine[]>([])
  const [preview, setPreview] = useState<string | null>(prescription?.preview_url ?? null)

  useEffect(() => {
    if (!rxOpen) {
      setOcr('idle')
      setSuggestions([])
    }
  }, [rxOpen])

  function dismiss() {
    if (!prescription && !doctorCallback) track('rx_abandon')
    closeRx()
  }

  if (!rxOpen) return null

  async function handleFile(file: File) {
    setBusy(true)
    try {
      const prepared = await prepareRxFile(file)
      const thumb = previewUrlFor(prepared)
      setPreview(thumb)
      const rx = await uploadPrescription(prepared.name, prepared.type || 'image/jpeg')
      setPrescription({ ...rx, preview_url: thumb })
      track('rx_completed', { method: 'upload' })
      push('Prescription uploaded')
      setOcr('reading')
      const catalogue = applyZoneToCatalogue(await getMedicines().catch(() => MOCK_MEDICINES), zone)
      const extracted = await simulateOcr(catalogue)
      setSuggestions(extracted)
      setOcr('done')
      for (const medicine of extracted) {
        await addItem(medicine, 1)
      }
      if (extracted.length) {
        push(`OCR found ${extracted.length} medicine${extracted.length > 1 ? 's' : ''} — added to cart`)
      }
    } catch (err) {
      push(err instanceof Error ? err.message : 'Could not read this file', 'error')
      setOcr('idle')
    } finally {
      setBusy(false)
    }
  }

  async function handleCallback() {
    setBusy(true)
    try {
      const rx = await requestDoctorCallback()
      setPrescription(rx)
      requestCallback()
      track('rx_completed', { method: 'callback' })
      push('Doctor callback requested — checkout unlocked')
      closeRx()
    } catch (err) {
      push(err instanceof Error ? err.message : 'Could not request callback', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="absolute inset-0 z-[90] flex items-end justify-center bg-navy/50 p-3">
      <button type="button" className="absolute inset-0" aria-label="Close" onClick={dismiss} />
      <div className="relative mb-16 max-h-[80%] w-full overflow-y-auto rounded-[28px] bg-white p-5 shadow-2xl animate-fade-up">
        <h3 className="text-lg font-black text-navy">Upload Rx in 30 seconds</h3>
        <p className="mt-1 text-xs text-muted">
          Schedule H items can sit in your cart. Checkout needs an upload or a free doctor callback.
        </p>
        <div className="mt-4">
          <PrescriptionUpload
            filename={prescription?.filename}
            previewUrl={preview ?? prescription?.preview_url}
            busy={busy}
            onFile={(file) => void handleFile(file)}
            onRemove={() => {
              setPrescription(null)
              setPreview(null)
              setSuggestions([])
              setOcr('idle')
              push('Prescription removed', 'info')
            }}
          />
        </div>
        {ocr === 'reading' && (
          <p className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-teal">
            <LoaderCircle className="h-4 w-4 animate-spin" /> Reading prescription…
          </p>
        )}
        {ocr === 'done' && suggestions.length > 0 && (
          <div className="mt-3 rounded-2xl bg-mint px-3 py-3">
            <p className="text-xs font-bold text-teal">OCR suggestions added to cart</p>
            <ul className="mt-1 space-y-1 text-sm font-semibold text-navy">
              {suggestions.map((item) => (
                <li key={item.id}>{item.name}</li>
              ))}
            </ul>
          </div>
        )}
        <Button variant="outline" className="mt-4 w-full" disabled={busy} onClick={() => void handleCallback()}>
          <Phone className="h-4 w-4" /> Request a free doctor callback
        </Button>
        {doctorCallback && (
          <p className="mt-2 text-xs font-bold text-teal">A pharmacist will call you. Checkout is unlocked.</p>
        )}
        <Button className="mt-3 w-full" onClick={dismiss}>
          {prescription ? 'Done' : 'Close'}
        </Button>
        <p className="mt-2 text-center text-[10px] text-muted">Demo only — nothing is medically validated.</p>
      </div>
    </div>
  )
}
