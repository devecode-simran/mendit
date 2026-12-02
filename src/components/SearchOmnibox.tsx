import { Clock, Search, Sparkles, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { SEARCH_DEBOUNCE_MS } from '../lib/constants'
import { MOCK_MEDICINES } from '../data/mock'
import { applyZoneToCatalogue } from '../lib/zones'
import { clearRecentSearches, groupSearch, pushRecentSearch, readRecentSearches } from '../lib/search'
import { useUser } from '../context/UserContext'
import { Highlight } from './Highlight'

const TRENDING = ['fever', 'Paracetamol', 'Dolo', 'allergy']

type Props = {
  value: string
  onChange: (value: string) => void
  onSubmit?: (value: string) => void
  placeholder?: string
  className?: string
  variant?: 'hero' | 'page'
}

export function SearchOmnibox({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search "paracetamol"',
  className = '',
  variant = 'page',
}: Props) {
  const { zone } = useUser()
  const navigate = useNavigate()
  const boxRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [recent, setRecent] = useState(readRecentSearches)
  const debounced = useDebouncedValue(value, SEARCH_DEBOUNCE_MS)
  const catalogue = useMemo(() => applyZoneToCatalogue(MOCK_MEDICINES, zone), [zone])
  const grouped = useMemo(() => groupSearch(catalogue, debounced), [catalogue, debounced])
  const showResults = debounced.trim().length > 0
  const inputClass =
    variant === 'hero'
      ? 'h-11 w-full rounded-lg bg-white pl-10 pr-9 text-[14px] text-navy shadow-[0_1px_4px_rgba(0,0,0,0.12)] outline-none placeholder:text-[#9a9a9a]'
      : 'h-11 w-full rounded-xl border border-[#e8e8e8] bg-white pl-10 pr-9 text-[14px] text-navy outline-none'

  useEffect(() => {
    if (value.trim()) setOpen(true)
  }, [value])

  function commit(next: string) {
    const q = next.trim()
    if (!q) return
    setRecent(pushRecentSearch(q))
    setOpen(false)
    onSubmit?.(q)
  }

  return (
    <div ref={boxRef} className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 top-[14px] h-4 w-4 text-[#8a8a8a]" />
      <input
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          window.setTimeout(() => setOpen(false), 180)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            commit(value)
          }
          if (e.key === 'Escape') setOpen(false)
        }}
        placeholder={placeholder}
        className={inputClass}
        aria-label="Search medicines"
        autoComplete="off"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          className="absolute right-2.5 top-[11px] rounded-full p-1 text-slate-400"
          onClick={() => {
            onChange('')
            setOpen(true)
          }}
        >
          <X className="h-4 w-4" />
        </button>
      )}
      {open && (
        <div className="absolute left-0 right-0 top-[48px] z-[70] max-h-[340px] overflow-y-auto rounded-2xl bg-white p-3 shadow-[0_12px_32px_rgba(0,0,0,0.16)]">
          {!showResults && (
            <>
              {recent.length > 0 && (
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <p className="text-[11px] font-black uppercase tracking-widest text-muted">Recent</p>
                    <button
                      type="button"
                      className="text-[11px] font-bold text-teal"
                      onClick={() => {
                        clearRecentSearches()
                        setRecent([])
                      }}
                    >
                      Clear
                    </button>
                  </div>
                  {recent.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left text-sm font-semibold text-navy hover:bg-fog"
                      onClick={() => {
                        onChange(item)
                        commit(item)
                      }}
                    >
                      <Clock className="h-3.5 w-3.5 text-muted" />
                      {item}
                    </button>
                  ))}
                </div>
              )}
              <p className="mb-1 mt-2 text-[11px] font-black uppercase tracking-widest text-muted">Trending</p>
              <div className="flex flex-wrap gap-1.5">
                {TRENDING.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="rounded-full bg-fog px-3 py-1.5 text-[12px] font-bold text-navy"
                    onClick={() => {
                      onChange(item)
                      commit(item)
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </>
          )}
          {showResults && grouped.ranked.length === 0 && (
            <p className="px-2 py-4 text-sm font-semibold text-muted">No matches for “{debounced}”</p>
          )}
          {showResults && grouped.brands.length > 0 && (
            <Section title="Brands">
              {grouped.brands.map((row) => (
                <button
                  key={row.medicine.id}
                  type="button"
                  className="flex w-full flex-col rounded-xl px-2 py-2 text-left hover:bg-fog"
                  onClick={() => {
                    setRecent(pushRecentSearch(row.medicine.name))
                    navigate(`/medicines/${row.medicine.id}`)
                    setOpen(false)
                  }}
                >
                  <p className="text-sm font-bold text-navy">
                    <Highlight text={row.medicine.name} query={debounced} />
                  </p>
                  <p className="text-[11px] text-muted">{row.medicine.generic_name}</p>
                </button>
              ))}
            </Section>
          )}
          {showResults && grouped.salts.length > 0 && (
            <Section title="Salts">
              {grouped.salts.map((row) => (
                <button
                  key={row.generic}
                  type="button"
                  className="w-full rounded-xl px-2 py-2 text-left hover:bg-fog"
                  onClick={() => {
                    onChange(row.generic)
                    commit(row.generic)
                  }}
                >
                  <p className="text-sm font-bold text-navy">
                    <Highlight text={row.generic} query={debounced} />
                  </p>
                  <p className="text-[11px] text-muted">{row.medicines.map((item) => item.name).join(' · ')}</p>
                </button>
              ))}
            </Section>
          )}
          {showResults && grouped.symptoms.length > 0 && (
            <Section title="Symptoms">
              {grouped.symptoms.map((row) => (
                <button
                  key={row.symptom}
                  type="button"
                  className="w-full rounded-xl px-2 py-2 text-left hover:bg-fog"
                  onClick={() => {
                    onChange(row.symptom)
                    commit(row.symptom)
                  }}
                >
                  <p className="inline-flex items-center gap-1 text-sm font-bold capitalize text-navy">
                    <Sparkles className="h-3.5 w-3.5 text-teal" />
                    <Highlight text={row.symptom} query={debounced} />
                  </p>
                  <p className="text-[11px] text-muted">{row.medicines.map((item) => item.name).join(' · ')}</p>
                </button>
              ))}
            </Section>
          )}
        </div>
      )}
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-1">
      <p className="mb-1 text-[11px] font-black uppercase tracking-widest text-muted">{title}</p>
      {children}
    </div>
  )
}
