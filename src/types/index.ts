export type Medicine = {
  id: string
  name: string
  generic_name: string
  category: string
  description: string
  price: number
  mrp: number
  discount: number
  rating: number
  delivery_minutes: number
  prescription_required: boolean
  image: string
  stock: number
  dosage: string
  manufacturer: string
  pack_size: string
}

export type Category = {
  id: string
  name: string
  slug: string
  description: string
  icon: string
  item_count: number
}

export type Address = {
  label: string
  line: string
  city: string
  pincode: string
}

export type CartItem = {
  medicine: Medicine
  quantity: number
}

export type OrderItem = {
  medicine_id: string
  name: string
  quantity: number
  price: number
  prescription_required: boolean
}

export type Order = {
  id: string
  items: OrderItem[]
  subtotal: number
  delivery_fee: number
  discount: number
  total: number
  payment_method: string
  address: Address
  status: string
  created_at: string
  eta_minutes: number
  prescription_id?: string | null
}

export type TrackingStep = {
  key: string
  label: string
  completed: boolean
  current: boolean
  time?: string | null
}

export type Tracking = {
  order_id: string
  status: string
  eta_label: string
  partner_name: string
  partner_rating: number
  partner_phone: string
  pharmacy_name: string
  steps: TrackingStep[]
}

export type Prescription = {
  id: string
  filename: string
  content_type: string
  status: string
  uploaded_at: string
  preview_url?: string | null
}

export type AdminStats = {
  total_orders: number
  revenue: number
  active_deliveries: number
  pending_prescriptions: number
}

export type MedicineFilters = {
  q?: string
  category?: string
  prescription?: boolean
  min_price?: number
  max_price?: number
  max_delivery?: number
  sort?: 'popular' | 'price_asc' | 'price_desc' | 'fastest'
}
