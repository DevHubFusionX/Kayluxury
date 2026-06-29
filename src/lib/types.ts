// ──────────────────────────────────────────────
// Shared types for the Kayluxury storefront
// ──────────────────────────────────────────────

export interface Product {
  id: string
  name: string
  price: number
  category: string
  images: string[]
  sizes: string[]
  colors: { name: string; hex: string }[]
  description: string
  details: string[]
  inStock: boolean
}

export interface Category {
  id: string
  name: string
  image: string
  count: number
}

export interface ProductsResponse {
  total: number
  page: number
  limit: number
  data: Product[]
}

export type SortOption = 'price_asc' | 'price_desc' | ''

export interface ProductQueryParams {
  page?: number
  limit?: number
  category?: string
  sort?: SortOption
}

export interface OrderItem {
  id: string
  name: string
  size: string
  quantity: number
  price: number
}

export interface Order {
  id: string
  name: string
  email: string
  phone: string
  address: string
  items: OrderItem[]
  total: number
  status: 'pending' | 'processing' | 'shipped' | 'delivered'
  createdAt: string
}

export interface OrderPayload {
  name: string
  email: string
  phone: string
  address: string
  items: OrderItem[]
  total: number
}
