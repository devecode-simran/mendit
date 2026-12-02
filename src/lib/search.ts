import { MAX_RECENT_SEARCHES, SEARCH_HISTORY_KEY } from './constants'
import type { Medicine } from '../types'

export type MatchKind = 'brand' | 'salt' | 'symptom' | 'category'

export type RankedMedicine = {
  medicine: Medicine
  score: number
  kinds: MatchKind[]
  matchedOn: string
}

export const SYMPTOM_INDEX: { symptom: string; needles: string[] }[] = [
  { symptom: 'fever', needles: ['paracetamol', 'dolo', 'crocin', 'calpol'] },
  { symptom: 'headache', needles: ['paracetamol', 'dolo', 'crocin', 'calpol', 'combiflam', 'ibuprofen'] },
  { symptom: 'pain', needles: ['paracetamol', 'dolo', 'crocin', 'calpol', 'combiflam', 'ibuprofen'] },
  { symptom: 'cold', needles: ['vicks', 'sinarest', 'cetirizine', 'okacet'] },
  { symptom: 'cough', needles: ['vicks', 'sinarest'] },
  { symptom: 'allergy', needles: ['cetirizine', 'okacet', 'montair'] },
  { symptom: 'acidity', needles: ['pantoprazole'] },
  { symptom: 'diabetes', needles: ['metformin', 'accu-chek', 'glucon'] },
  { symptom: 'thyroid', needles: ['thyronorm', 'thyroxine'] },
  { symptom: 'bp', needles: ['amlodipine'] },
  { symptom: 'blood pressure', needles: ['amlodipine'] },
  { symptom: 'infection', needles: ['azithromycin', 'azithral'] },
  { symptom: 'vitamin', needles: ['vitamin', 'shelcal', 'zincovit', 'cholecalciferol'] },
  { symptom: 'baby', needles: ['pampers', "johnson", 'sebamed'] },
  { symptom: 'wound', needles: ['dettol', 'band-aid', 'betadine'] },
  { symptom: 'cut', needles: ['dettol', 'band-aid', 'betadine'] },
]

export function normalizeSearch(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9+]+/g, ' ').trim()
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  const curr = new Array<number>(b.length + 1)
  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost)
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j]
  }
  return prev[b.length]
}

export function fuzzyScore(haystack: string, needle: string): number {
  const h = normalizeSearch(haystack)
  const n = normalizeSearch(needle)
  if (!n || !h) return 0
  if (h === n) return 100
  if (h.startsWith(n)) return 92
  if (h.split(' ').some((token) => token.startsWith(n))) return 84
  if (h.includes(n)) return 76
  if (n.length >= 4) {
    for (const token of h.split(' ')) {
      if (Math.abs(token.length - n.length) > 2) continue
      const distance = levenshtein(token, n)
      if (distance <= 1) return 68
      if (distance <= 2 && n.length >= 6) return 54
    }
  }
  return 0
}

function matchingSymptoms(query: string): string[] {
  const n = normalizeSearch(query)
  if (!n) return []
  return SYMPTOM_INDEX.filter((row) => fuzzyScore(row.symptom, n) >= 70 || row.symptom.startsWith(n)).map(
    (row) => row.symptom,
  )
}

export function rankMedicines(catalogue: Medicine[], query: string): RankedMedicine[] {
  const q = query.trim()
  if (!q) return []
  const symptoms = matchingSymptoms(q)
  const ranked: RankedMedicine[] = []

  for (const medicine of catalogue) {
    const brand = fuzzyScore(medicine.name, q)
    const salt = fuzzyScore(medicine.generic_name, q)
    const category = fuzzyScore(medicine.category, q)
    const blob = `${medicine.name} ${medicine.generic_name}`.toLowerCase()
    const hitSymptoms = symptoms.filter((symptom) => {
      const row = SYMPTOM_INDEX.find((item) => item.symptom === symptom)
      return row?.needles.some((needle) => blob.includes(needle))
    })
    const symptomScore = hitSymptoms.length ? 80 : 0
    const score = Math.max(brand, salt, category, symptomScore)
    if (score <= 0) continue

    const kinds: MatchKind[] = []
    if (brand >= 54) kinds.push('brand')
    if (salt >= 54) kinds.push('salt')
    if (symptomScore >= 54) kinds.push('symptom')
    if (category >= 70) kinds.push('category')
    if (!kinds.length) kinds.push(brand >= salt ? 'brand' : 'salt')

    ranked.push({
      medicine,
      score,
      kinds,
      matchedOn: hitSymptoms[0] ?? (salt > brand ? medicine.generic_name : medicine.name),
    })
  }

  return ranked.sort((a, b) => b.score - a.score || a.medicine.name.localeCompare(b.medicine.name))
}

export function groupSearch(catalogue: Medicine[], query: string) {
  const ranked = rankMedicines(catalogue, query)
  const salts = new Map<string, Medicine[]>()
  for (const row of ranked.filter((item) => item.kinds.includes('salt'))) {
    const key = row.medicine.generic_name
    const list = salts.get(key) ?? []
    list.push(row.medicine)
    salts.set(key, list)
  }

  const symptoms = new Map<string, Medicine[]>()
  for (const row of ranked.filter((item) => item.kinds.includes('symptom'))) {
    const key = row.matchedOn
    const list = symptoms.get(key) ?? []
    list.push(row.medicine)
    symptoms.set(key, list)
  }

  const categories = new Map<string, number>()
  for (const row of ranked) {
    categories.set(row.medicine.category, (categories.get(row.medicine.category) ?? 0) + 1)
  }

  return {
    ranked,
    brands: ranked.filter((item) => item.kinds.includes('brand')).slice(0, 5),
    salts: [...salts.entries()].slice(0, 4).map(([generic, medicines]) => ({ generic, medicines: medicines.slice(0, 4) })),
    symptoms: [...symptoms.entries()].slice(0, 3).map(([symptom, medicines]) => ({
      symptom,
      medicines: medicines.slice(0, 6),
    })),
    categories: [...categories.entries()].slice(0, 4).map(([name, count]) => ({ name, count })),
  }
}

export function readRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY)
    const parsed = raw ? (JSON.parse(raw) as unknown) : []
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0) : []
  } catch {
    return []
  }
}

export function pushRecentSearch(query: string): string[] {
  const next = query.trim()
  if (!next) return readRecentSearches()
  const history = [next, ...readRecentSearches().filter((item) => item.toLowerCase() !== next.toLowerCase())].slice(
    0,
    MAX_RECENT_SEARCHES,
  )
  localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history))
  return history
}

export function clearRecentSearches(): void {
  localStorage.removeItem(SEARCH_HISTORY_KEY)
}
