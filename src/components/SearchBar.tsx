import { Search } from 'lucide-react'
import type { FormEvent } from 'react'

type Props = {
  value: string
  onChange: (value: string) => void
  onSubmit?: () => void
  placeholder?: string
  className?: string
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search for atta, dal, coke and more',
  className = '',
}: Props) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSubmit?.()
  }

  return (
    <form onSubmit={handleSubmit} className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8a8a]" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-xl border border-[#e8e8e8] bg-white pl-10 pr-3 text-[14px] text-navy outline-none"
      />
    </form>
  )
}
