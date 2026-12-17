// Toate cererile catre backend sunt grupate aici, intr-un singur loc.
// Adresa backend-ului vine din fisierul .env (VITE_API_URL).
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

// Functie generala: trimite cererea si intoarce raspunsul JSON (sau arunca o eroare)
async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  // 204 = "No Content" (de exemplu dupa stergere): nu exista JSON in raspuns
  if (response.status === 204) {
    return null
  }

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error ?? `Eroare ${response.status}`)
  }
  return data
}

export const api = {
  url: API_URL,

  // GET /api/health
  getHealth: () => request('/api/health'),

  // GET /api/categories
  getCategories: () => request('/api/categories'),

  // POST /api/categories
  createCategory: (category) =>
    request('/api/categories', { method: 'POST', body: JSON.stringify(category) }),

  // GET /api/products
  getProducts: () => request('/api/products'),

  // GET /api/products/{id}
  getProduct: (id) => request(`/api/products/${id}`),

  // POST /api/products
  createProduct: (product) =>
    request('/api/products', { method: 'POST', body: JSON.stringify(product) }),

  // DELETE /api/products/{id}
  deleteProduct: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),
}



// --- Recenzii (laboratorul 09) ---

// REVIEWS_BASE = adresa backend-ului, fără "/api" la final.
// import.meta.env.VITE_API_URL = o variabilă din fișierul .env (dacă există);
// || înseamnă "sau": dacă prima valoare lipsește, se ia a doua (http://localhost:8080).
const REVIEWS_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8080')
  .replace(/\/+$/, '')    // taie "/" de la sfârșit, dacă sunt
  .replace(/\/api$/, ''); // taie "/api" de la sfârșit, dacă e

// Transformă un răspuns cu eroare într-un obiect Error cu mesaj ușor de citit.
// "async" = funcția poate folosi "await" (așteaptă lucruri care vin mai târziu).
async function reviewError(res) {
  // citește corpul răspunsului ca JSON; dacă nu e JSON valid, .catch întoarce un obiect gol {}
  const body = await res.json().catch(() => ({}));
  const fields = body.errors || {};   // erorile pe câmpuri (de la POST/PUT) sau obiect gol
  // Object.values(...).join(' ') lipește mesajele într-un singur text;
  // dacă nu există, folosim body.error, iar la final "Eroare 404" etc.
  const message = Object.values(fields).join(' ')
    || body.error || `Eroare ${res.status}`;
  const error = new Error(message);   // obiect de eroare JavaScript, cu mesajul nostru
  error.fields = fields;              // păstrăm erorile pe câmpuri (le folosim la Lab 10)
  return error;
}

// "export" = funcția poate fi importată din alte fișiere.
// GET: aduce recenziile unui produs.
export async function getReviews(productId) {
  // fetch trimite cererea; `${...}` introduce valori în text (ghilimele oblice ` `)
  const res = await fetch(`${REVIEWS_BASE}/api/products/${productId}/reviews`);
  // fetch NU dă eroare la 400/404, de aceea verificăm res.ok (adevărat pentru 200–299)
  if (!res.ok) throw await reviewError(res); // "throw" aruncă eroarea; o prinde .catch din componentă
  return res.json();                         // transformă textul JSON în listă JavaScript
}

// POST: creează o recenzie.
export async function createReview(data) {
  const res = await fetch(`${REVIEWS_BASE}/api/reviews`, {
    method: 'POST',                                   // metoda HTTP
    headers: { 'Content-Type': 'application/json' },  // anunță serverul că trimitem JSON
    body: JSON.stringify(data),                       // transformă obiectul JavaScript în text JSON
  });
  if (!res.ok) throw await reviewError(res);
  return res.json();                                  // recenzia creată, cu id și createdAt
}

// DELETE: șterge o recenzie.
export async function deleteReview(id) {
  const url = `${REVIEWS_BASE}/api/reviews/${id}`;
  const res = await fetch(url, { method: 'DELETE' });
  if (!res.ok) throw await reviewError(res);
  // la succes serverul răspunde 204 (fără corp), deci NU apelăm res.json()
}

