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