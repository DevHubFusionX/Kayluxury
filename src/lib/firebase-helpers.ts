import {
  collection,
  getDocs,
  type DocumentData,
  type QuerySnapshot,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { Product } from './types'

// ──────────────────────────────────────────────
// Collection references
// ──────────────────────────────────────────────

export const productsCol = collection(db, 'products')
export const categoriesCol = collection(db, 'categories')
export const ordersCol = collection(db, 'orders')

// ──────────────────────────────────────────────
// Document mappers
// ──────────────────────────────────────────────

export function mapProduct(id: string, data: DocumentData): Product {
  return {
    id,
    name: String(data.name ?? ''),
    price: Number(data.price ?? 0),
    category: String(data.category ?? ''),
    images: Array.isArray(data.images) ? data.images : [],
    sizes: Array.isArray(data.sizes) ? data.sizes : [],
    colors: Array.isArray(data.colors) ? data.colors : [],
    description: String(data.description ?? ''),
    details: Array.isArray(data.details) ? data.details : [],
    inStock: Boolean(data.inStock),
  }
}

import type { Order, OrderItem } from './types'

export function mapOrder(id: string, data: DocumentData): Order {
  return {
    id,
    name: String(data.name ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    address: String(data.address ?? ''),
    items: Array.isArray(data.items) ? (data.items as OrderItem[]) : [],
    total: Number(data.total ?? 0),
    status: (data.status as Order['status']) ?? 'pending',
    createdAt: String(data.createdAt ?? new Date().toISOString()),
  }
}

// ──────────────────────────────────────────────
// Shared utilities
// ──────────────────────────────────────────────

/** Map every document in a snapshot through a typed mapper function. */
export function mapSnapshot<T>(
  snapshot: QuerySnapshot,
  mapper: (id: string, data: DocumentData) => T,
): T[] {
  return snapshot.docs.map((d) => mapper(d.id, d.data()))
}

/** Sort a products array in-place by the given sort key. */
export function sortProducts(products: Product[], sort?: string): Product[] {
  if (sort === 'price_asc') return products.sort((a, b) => a.price - b.price)
  if (sort === 'price_desc') return products.sort((a, b) => b.price - a.price)
  return products.sort((a, b) => a.name.localeCompare(b.name))
}

/** Paginate an array and return the slice with metadata. */
export function paginate<T>(
  items: T[],
  page: number,
  limit: number,
): { total: number; page: number; limit: number; data: T[] } {
  const start = (page - 1) * limit
  return { total: items.length, page, limit, data: items.slice(start, start + limit) }
}

/** Fetch all product category strings (used for per-category counts). */
export async function getProductCategoryNames(): Promise<string[]> {
  const snap = await getDocs(productsCol)
  return snap.docs.map((d) => String(d.data().category ?? ''))
}
