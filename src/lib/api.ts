// ──────────────────────────────────────────────
// Barrel file — re-exports everything so existing
// imports like `import { api, type Product } from '../lib/api'`
// continue to work without any changes.
// ──────────────────────────────────────────────

// Re-export all types
export type {
  Product,
  Category,
  ProductsResponse,
  ProductQueryParams,
  SortOption,
  OrderItem,
  Order,
  OrderPayload,
} from './types'

// Import domain APIs
import { productsApi, imageApi } from './products'
import { categoriesApi } from './categories'
import { ordersApi } from './orders'

// Compose into a single `api` object that matches the old interface
export const api = {
  // Products
  getProducts: productsApi.getAll,
  getProduct: productsApi.getById,
  createProduct: productsApi.create,
  updateProduct: productsApi.update,
  deleteProduct: productsApi.delete,

  // Categories
  getCategories: categoriesApi.getAll,
  createCategory: categoriesApi.create,
  updateCategory: categoriesApi.update,
  deleteCategory: categoriesApi.delete,

  // Orders
  createOrder: ordersApi.create,
  getOrders: ordersApi.getAll,
  subscribeToOrders: ordersApi.subscribe,
  updateOrderStatus: ordersApi.updateStatus,

  // Images
  uploadProductImage: imageApi.upload,
  deleteProductImage: imageApi.delete,
}
