// Toate cererile către backend sunt grupate aici, într-un singur loc.
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080')
  .replace(/\/+$/, '')
  .replace(/\/api$/, '')

// Funcție generală: trimite cererea și întoarce răspunsul JSON (sau aruncă o eroare structurată)
async function request(path, options = {}) {
  const hasBody = options.body !== undefined
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  if (response.status === 204) {
    return null
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const fields = data.errors || {}
    const message =
      Object.values(fields).join(' ') || data.error || `Eroare ${response.status}`
    const error = new Error(message)
    error.status = response.status
    error.fields = fields
    throw error
  }

  return data
}

export const api = {
  url: API_URL,

  // Stare și statistici
  getHealth: () => request('/api/health'),
  getStats: () => request('/api/stats'),

  // Categorii
  getCategories: () => request('/api/categories'),
  getCategory: (id) => request(`/api/categories/${id}`),
  getCategoryProducts: (id) => request(`/api/categories/${id}/products`),
  createCategory: (category) =>
    request('/api/categories', { method: 'POST', body: JSON.stringify(category) }),
  updateCategory: (id, category) =>
    request(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(category) }),
  deleteCategory: (id) =>
    request(`/api/categories/${id}`, { method: 'DELETE' }),

  // Produse (cu suport pentru căutare, filtrare după categorie și sortare)
  getProducts: (filters = {}) => {
    const params = new URLSearchParams()
    if (filters.search?.trim()) params.set('search', filters.search.trim())
    if (filters.categoryId) params.set('categoryId', String(filters.categoryId))
    if (filters.sort) params.set('sort', filters.sort)
    const query = params.toString()
    return request(query ? `/api/products?${query}` : '/api/products')
  },
  getProduct: (id) => request(`/api/products/${id}`),
  createProduct: (product) =>
    request('/api/products', { method: 'POST', body: JSON.stringify(product) }),
  updateProduct: (id, product) =>
    request(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(product) }),
  deleteProduct: (id) =>
    request(`/api/products/${id}`, { method: 'DELETE' }),

  // Recenzii
  getReviews: (productId) => request(`/api/products/${productId}/reviews`),
  createReview: (data) =>
    request('/api/reviews', { method: 'POST', body: JSON.stringify(data) }),
  updateReview: (id, data) =>
    request(`/api/reviews/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteReview: (id) =>
    request(`/api/reviews/${id}`, { method: 'DELETE' }),

  // Contact
  getContactMessages: () => request('/api/contact'),
  sendContactMessage: (data) =>
    request('/api/contact', { method: 'POST', body: JSON.stringify(data) }),
  deleteContactMessage: (id) =>
    request(`/api/contact/${id}`, { method: 'DELETE' }),
}

// Exporturi păstrate pentru compatibilitate cu ReviewSection.jsx
export const getReviews = (productId) => api.getReviews(productId)
export const createReview = (data) => api.createReview(data)
export const updateReview = (id, data) => api.updateReview(id, data)
export const deleteReview = (id) => api.deleteReview(id)