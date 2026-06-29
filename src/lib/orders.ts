import {
  addDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { Order, OrderPayload } from './types'
import { ordersCol, mapOrder, mapSnapshot } from './firebase-helpers'

// ──────────────────────────────────────────────
// Orders API
// ──────────────────────────────────────────────

export const ordersApi = {
  create: async (payload: OrderPayload): Promise<{ message: string; orderId: string }> => {
    const docRef = await addDoc(ordersCol, {
      ...payload,
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
      createdAtTimestamp: serverTimestamp(),
    })
    return { message: 'Order saved successfully', orderId: docRef.id }
  },

  getAll: async (): Promise<Order[]> => {
    const snapshot = await getDocs(query(ordersCol, orderBy('createdAt', 'desc')))
    return mapSnapshot(snapshot, mapOrder)
  },

  subscribe: (
    callback: (orders: Order[]) => void,
    onError?: (err: Error) => void,
  ): Unsubscribe => {
    return onSnapshot(
      query(ordersCol, orderBy('createdAt', 'desc')),
      (snapshot) => callback(mapSnapshot(snapshot, mapOrder)),
      (err) => {
        console.warn('Orders subscription error:', err.message.replace(/[\r\n]/g, ''))
        onError?.(err)
      },
    )
  },

  updateStatus: async (id: string, status: Order['status']): Promise<void> => {
    await updateDoc(doc(db, 'orders', id), { status })
  },
}
