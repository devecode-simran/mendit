import { filterMedicines } from '../lib/catalog'
import { apiUnavailableMessage, localDemoLogin, localDemoRegister } from '../lib/demoAuth'
import { http, shouldUseMock } from '../lib/http'
import { quoteCart } from '../lib/pricing'
import {
  MOCK_ADMIN_STATS,
  MOCK_CATEGORIES,
  MOCK_MEDICINES,
  MOCK_ORDERS,
  MOCK_PRESCRIPTIONS,
  mockTracking,
} from '../data/mock'
import type { AdminStats, AuthUser, Category, Medicine, MedicineFilters, Order, Prescription, ProductMetrics, Tracking } from '../types'

export async function getMedicines(filters: MedicineFilters = {}): Promise<Medicine[]> {
  try {
    const qs = new URLSearchParams()
    if (filters.q) {
      const found = await http<Medicine[]>(`/api/medicines/search?q=${encodeURIComponent(filters.q)}`)
      return filterMedicines(found, { ...filters, q: undefined })
    }
    if (filters.category) qs.set('category', filters.category)
    if (filters.prescription !== undefined) qs.set('prescription', String(filters.prescription))
    if (filters.min_price !== undefined) qs.set('min_price', String(filters.min_price))
    if (filters.max_price !== undefined) qs.set('max_price', String(filters.max_price))
    if (filters.max_delivery !== undefined) qs.set('max_delivery', String(filters.max_delivery))
    if (filters.sort) qs.set('sort', filters.sort)
    const suffix = qs.toString() ? `?${qs.toString()}` : ''
    return await http<Medicine[]>(`/api/medicines${suffix}`)
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    return filterMedicines(MOCK_MEDICINES, filters)
  }
}

export async function getMedicine(id: string): Promise<Medicine> {
  try {
    return await http<Medicine>(`/api/medicines/${id}`)
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    const found = MOCK_MEDICINES.find((m) => m.id === id)
    if (!found) throw new Error('Medicine not found')
    return found
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    return await http<Category[]>('/api/categories')
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    return MOCK_CATEGORIES
  }
}

export async function getCategoryMedicines(category: string): Promise<Medicine[]> {
  try {
    return await http<Medicine[]>(`/api/categories/${encodeURIComponent(category)}/medicines`)
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    return filterMedicines(MOCK_MEDICINES, { category })
  }
}

export async function createOrder(payload: {
  items: { medicine_id: string; quantity: number }[]
  payment_method: 'upi' | 'card' | 'cod'
  address: { label: string; line: string; city: string; pincode: string }
  prescription_id?: string | null
  doctor_callback?: boolean
}): Promise<Order> {
  try {
    return await http<Order>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    const today = new Date()
    const id = `MD-${today.toISOString().slice(0, 10).replaceAll('-', '')}-${String(today.getTime()).slice(-4)}`
    const subtotal = payload.items.reduce((sum, line) => {
      const med = MOCK_MEDICINES.find((m) => m.id === line.medicine_id)
      return sum + (med?.price ?? 0) * line.quantity
    }, 0)
    const totals = quoteCart(subtotal)
    return {
      id,
      items: payload.items.map((line) => {
        const med = MOCK_MEDICINES.find((m) => m.id === line.medicine_id)!
        return {
          medicine_id: med.id,
          name: med.name,
          quantity: line.quantity,
          price: med.price,
          prescription_required: med.prescription_required,
        }
      }),
      subtotal,
      delivery_fee: totals.deliveryFee,
      discount: totals.discount,
      total: totals.total,
      payment_method: payload.payment_method,
      address: payload.address,
      status: 'Order confirmed',
      created_at: today.toISOString(),
      eta_minutes: 18,
      prescription_id: payload.prescription_id,
    }
  }
}

export async function getOrders(): Promise<Order[]> {
  try {
    return await http<Order[]>('/api/orders')
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    return MOCK_ORDERS
  }
}

export async function getOrder(id: string): Promise<Order> {
  try {
    return await http<Order>(`/api/orders/${id}`)
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    const found = MOCK_ORDERS.find((o) => o.id === id)
    if (!found) throw new Error('Order not found')
    return found
  }
}

export async function getTracking(id: string): Promise<Tracking> {
  try {
    return await http<Tracking>(`/api/orders/${id}/tracking`)
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    const order = MOCK_ORDERS.find((o) => o.id === id)
    return mockTracking(id, order?.status ?? 'Out for delivery')
  }
}

export async function requestDoctorCallback(): Promise<Prescription> {
  try {
    return await http<Prescription>('/api/prescriptions/callback', { method: 'POST' })
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    return {
      id: `rx-callback-${Date.now()}`,
      filename: 'Doctor callback requested',
      content_type: 'application/json',
      status: 'pending',
      uploaded_at: new Date().toISOString(),
    }
  }
}

export async function uploadPrescription(filename: string, contentType: string): Promise<Prescription> {
  try {
    return await http<Prescription>('/api/prescriptions', {
      method: 'POST',
      body: JSON.stringify({ filename, content_type: contentType }),
    })
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    return {
      id: `rx-${Date.now()}`,
      filename,
      content_type: contentType,
      status: 'uploaded',
      uploaded_at: new Date().toISOString(),
    }
  }
}

export async function getPrescriptions(): Promise<Prescription[]> {
  try {
    return await http<Prescription[]>('/api/prescriptions')
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    return MOCK_PRESCRIPTIONS
  }
}

export async function getHealth(): Promise<{ status: string; database?: string }> {
  return http('/api/health')
}

export async function login(email: string, password: string): Promise<{ access_token: string; user: AuthUser }> {
  try {
    return await http('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    const demo = localDemoLogin(email, password)
    if (demo) return demo
    throw new Error(apiUnavailableMessage())
  }
}

export async function registerAccount(payload: {
  name: string
  email: string
  password: string
  phone?: string
}): Promise<{ access_token: string; user: AuthUser }> {
  try {
    return await http('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) })
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    return localDemoRegister(payload)
  }
}

export async function getMe(): Promise<AuthUser> {
  return http('/api/auth/me')
}

export async function postAnalyticsEvents(events: { name: string; props?: Record<string, string | number | boolean>; created_at?: string }[]) {
  if (!events.length) return
  await http('/api/analytics/events', { method: 'POST', body: JSON.stringify({ events }) })
}

export async function getProductMetrics(): Promise<ProductMetrics> {
  return http('/api/analytics/metrics')
}

export async function getAdminStats(): Promise<AdminStats> {
  try {
    return await http<AdminStats>('/api/admin/stats')
  } catch (error) {
    if (!shouldUseMock(error)) throw error
    return MOCK_ADMIN_STATS
  }
}
