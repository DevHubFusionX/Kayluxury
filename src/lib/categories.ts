import {
  addDoc,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { Category } from './types'
import { categoriesCol, getProductCategoryNames } from './firebase-helpers'

// ──────────────────────────────────────────────
// Seed data (auto-created on first load if empty)
// ──────────────────────────────────────────────

const DEFAULT_CATEGORIES = [
  { name: 'Linen', image: 'https://images.unsplash.com/photo-1594932224828-b4b05a832974?q=80&w=500&auto=format&fit=crop' },
  { name: 'T-shirts', image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=500&auto=format&fit=crop' },
  { name: 'Bottoms', image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=500&auto=format&fit=crop' },
  { name: 'Footwear', image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=500&auto=format&fit=crop' },
  { name: 'Accessories', image: 'https://images.unsplash.com/photo-1523206489230-c012c64b2b48?q=80&w=500&auto=format&fit=crop' },
  { name: 'Shirts', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=500&auto=format&fit=crop' },
]

// ──────────────────────────────────────────────
// Categories API
// ──────────────────────────────────────────────

export const categoriesApi = {
  getAll: async (): Promise<Category[]> => {
    let snapshot = await getDocs(query(categoriesCol, orderBy('name', 'asc')))

    // Auto-seed default categories if the collection is empty.
    if (snapshot.empty) {
      await Promise.all(DEFAULT_CATEGORIES.map((c) => addDoc(categoriesCol, c)))
      snapshot = await getDocs(query(categoriesCol, orderBy('name', 'asc')))
    }

    // Count products per category.
    const productCategories = await getProductCategoryNames()

    return snapshot.docs.map((d) => {
      const data = d.data()
      const name = String(data.name ?? '')
      return {
        id: d.id,
        name,
        image: String(data.image ?? ''),
        count: productCategories.filter((cat: string) => cat === name).length,
      }
    })
  },

  create: async (name: string, image: string): Promise<string> => {
    const docRef = await addDoc(categoriesCol, { name, image })
    return docRef.id
  },

  update: async (id: string, updates: { name?: string; image?: string }): Promise<void> => {
    await updateDoc(doc(db, 'categories', id), updates)
  },

  delete: async (id: string): Promise<void> => {
    await deleteDoc(doc(db, 'categories', id))
  },
}
