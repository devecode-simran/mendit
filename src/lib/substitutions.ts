import type { Medicine } from '../types'

export function normalizeDose(dosage: string): string {
  return dosage.toLowerCase().replace(/\s+/g, '').replace(/ milligram/g, 'mg')
}

export function saltKey(medicine: Medicine): string {
  return `${medicine.generic_name.trim().toLowerCase()}|${normalizeDose(medicine.dosage)}`
}

export function requiresRx(medicine: Medicine): boolean {
  return medicine.prescription_required
}

export function findSubstitutes(medicine: Medicine, catalogue: Medicine[]): Medicine[] {
  const key = saltKey(medicine)
  return catalogue
    .filter((item) => item.id !== medicine.id && item.stock > 0 && saltKey(item) === key)
    .sort((a, b) => a.price - b.price)
}

export function pickInStockEquivalent(wanted: Medicine, catalogue: Medicine[]): Medicine | null {
  if (wanted.stock > 0) return wanted
  return findSubstitutes(wanted, catalogue)[0] ?? null
}
