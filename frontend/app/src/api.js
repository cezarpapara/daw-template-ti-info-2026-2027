const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await res.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const err = new Error(
      data?.error || data?.message || `Eroare HTTP ${res.status}`
    );
    err.status = res.status;
    err.fields = data?.fields || {};
    throw err;
  }

  return data;
}

export function getHealth() {
  return request('/api/health');
}

export function getProducts() {
  return request('/api/products');
}

export function getProduct(id) {
  return request(`/api/products/${encodeURIComponent(id)}`);
}

export function createProduct(payload) {
  return request('/api/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteProduct(id) {
  return request(`/api/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function getCategories() {
  return request('/api/categories');
}

export function createCategory(payload) {
  return request('/api/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getReviews(productId) {
  return request(`/api/products/${encodeURIComponent(productId)}/reviews`);
}

export function createReview(payload) {
  return request('/api/reviews', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateReview(id, payload) {
  return request(`/api/reviews/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteReview(id) {
  return request(`/api/reviews/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export const api = {
  url: API_BASE,
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
  getHealth,
  getProducts,
  getProduct,
  createProduct,
  deleteProduct,
  getCategories,
  createCategory,
  getReviews,
  createReview,
  updateReview,
  deleteReview,
};

export default api;