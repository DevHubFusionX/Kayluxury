import {
  addDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type QueryConstraint,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { Product, ProductQueryParams, ProductsResponse } from './types'
import { productsCol, mapProduct, mapSnapshot, sortProducts, paginate } from './firebase-helpers'

// ──────────────────────────────────────────────
// Products API
// ──────────────────────────────────────────────

export const productsApi = {
  getAll: async (params: ProductQueryParams = {}): Promise<ProductsResponse> => {
    const { page = 1, limit = 12, category, sort } = params
    const constraints: QueryConstraint[] = []

    if (category) {
      // Filter by category — sorting done in-memory to avoid requiring a Firestore composite index.
      constraints.push(where('category', '==', category))
    } else {
      // No filter — let Firestore handle sorting via single-field indexes.
      if (sort === 'price_asc') constraints.push(orderBy('price', 'asc'))
      else if (sort === 'price_desc') constraints.push(orderBy('price', 'desc'))
      else constraints.push(orderBy('name', 'asc'))
    }

    const snapshot = await getDocs(query(productsCol, ...constraints))
    let products = mapSnapshot(snapshot, mapProduct)

    // In-memory sort when category filter bypasses Firestore orderBy.
    if (category) {
      products = sortProducts(products, sort)
    }

    return paginate(products, page, limit)
  },

  getById: async (id: string): Promise<Product> => {
    const snap = await getDoc(doc(db, 'products', id))
    if (!snap.exists()) throw new Error('Product not found')
    return mapProduct(snap.id, snap.data())
  },

  create: async (product: Omit<Product, 'id'>): Promise<string> => {
    const docRef = await addDoc(productsCol, { ...product, createdAt: serverTimestamp() })
    return docRef.id
  },

  update: async (id: string, updates: Partial<Omit<Product, 'id'>>): Promise<void> => {
    await updateDoc(doc(db, 'products', id), updates)
  },

  delete: async (id: string): Promise<void> => {
    await deleteDoc(doc(db, 'products', id))
  },
}

// ──────────────────────────────────────────────
// Image uploads (Cloudinary)
// ──────────────────────────────────────────────

export const imageApi = {
  upload: async (file: File): Promise<string> => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

    if (!cloudName || !uploadPreset) {
      throw new Error(
        'Cloudinary environment variables (VITE_CLOUDINARY_CLOUD_NAME or VITE_CLOUDINARY_UPLOAD_PRESET) are missing in .env!',
      )
    }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', uploadPreset)

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: formData,
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error?.message || 'Failed to upload to Cloudinary')
    }

    const data = await res.json()
    return data.secure_url
  },

  delete: async (_imageUrl: string): Promise<void> => {
    // Client-side deletes on Cloudinary require signed requests.
    // Since this is a serverless frontend, we skip this to prevent CORS/security blocks.
  },
}
