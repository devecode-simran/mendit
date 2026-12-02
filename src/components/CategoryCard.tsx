import { Link } from 'react-router-dom'
import type { Category } from '../types'
import { Activity, Baby, Cloud, Droplets, FileHeart, PlusSquare, Sparkles, Thermometer } from 'lucide-react'

const icons = {
  'file-heart': FileHeart,
  thermometer: Thermometer,
  cloud: Cloud,
  sparkles: Sparkles,
  activity: Activity,
  droplets: Droplets,
  'plus-square': PlusSquare,
  baby: Baby,
}

const palettes = [
  'bg-[#FFF3C4] text-[#8A6D00]',
  'bg-[#D8F3DC] text-[#1B5E20]',
  'bg-[#D6E9FF] text-[#1565C0]',
  'bg-[#FFE0E6] text-[#C2185B]',
  'bg-[#E8DEFF] text-[#6A1B9A]',
  'bg-[#FFE4C9] text-[#E65100]',
  'bg-[#E3F2C8] text-[#558B2F]',
  'bg-[#D4F4F1] text-[#00695C]',
]

export function CategoryCard({ category, index = 0 }: { category: Category; index?: number }) {
  const Icon = icons[category.icon as keyof typeof icons] ?? Sparkles
  const short = category.name.replace(' Medicines', '').replace(' & Supplements', '').replace(' Care', '')
  return (
    <Link
      to={`/search?category=${encodeURIComponent(category.slug)}`}
      className="flex flex-col items-center text-center"
    >
      <div className={`mb-1.5 flex aspect-square w-full items-center justify-center rounded-xl ${palettes[index % palettes.length]}`}>
        <Icon className="h-6 w-6" strokeWidth={1.8} />
      </div>
      <p className="text-[11px] font-semibold leading-tight text-navy">{short}</p>
    </Link>
  )
}
