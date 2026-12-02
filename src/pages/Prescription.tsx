import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { useUser } from '../context/UserContext'
import { usePharmacyUi } from '../store/pharmacyUi'

export function PrescriptionPage() {
  const { rxUnlocked, doctorCallback, prescription } = useUser()
  const { openRx } = usePharmacyUi()
  const navigate = useNavigate()

  return (
    <div className="pb-4 pt-2">
      <h1 className="text-2xl font-black text-navy">Schedule H / Rx</h1>
      <p className="mt-2 text-sm text-muted">
        Upload a photo or PDF, or request a free doctor callback. Demo only — nothing is medically validated.
      </p>
      <div className="mt-5 rounded-[24px] bg-white p-5 shadow-sm">
        {rxUnlocked ? (
          <p className="text-sm font-bold text-teal">
            {doctorCallback ? 'Doctor callback requested' : `On file · ${prescription?.filename}`}
          </p>
        ) : (
          <p className="text-sm font-semibold text-navy">No prescription on file yet.</p>
        )}
        <Button className="mt-4 w-full" onClick={() => openRx()}>
          Upload Rx in 30 seconds
        </Button>
      </div>
      <Button className="mt-4 w-full" variant="outline" size="lg" disabled={!rxUnlocked} onClick={() => navigate('/checkout')}>
        Continue to checkout
      </Button>
    </div>
  )
}
