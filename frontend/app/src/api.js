// Toate cererile catre backend sunt grupate aici, intr-un singur loc.
// Adresa backend-ului vine din fisierul .env (VITE_API_URL).
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

// Token-ul primit la login este pastrat in localStorage (ramane si dupa refresh / inchiderea tab-ului)
const TOKEN_KEY = 'token'
export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const removeToken = () => localStorage.removeItem(TOKEN_KEY)

// Functie generala: trimite cererea si intoarce raspunsul JSON (sau arunca o eroare)
async function request(path, options = {}) {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json' }
  // Daca suntem logati, trimitem token-ul la fiecare cerere: "Authorization: Bearer <token>"
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers })
  } catch {
    // fetch arunca eroare doar daca serverul nu poate fi contactat deloc
    throw new Error('Serverul nu răspunde. Verificați dacă backend-ul este pornit.')
  }

  // 204 = "No Content" (de exemplu dupa stergere): nu exista JSON in raspuns
  if (response.status === 204) {
    return null
  }

  const data = await response.json()

  // 401 cu token trimis = token expirat/invalid (ex: delogat din alt tab).
  // Il stergem si mergem la pagina de login.
  if (response.status === 401 && token) {
    removeToken()
    window.location.assign('/login')
  }

  if (!response.ok) {
    throw new Error(data.error ?? `Eroare ${response.status}`)
  }
  return data
}

// Transforma un obiect { status: 'done', q: '' } in "?status=done" (ignora valorile goale)
function toQueryString(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      query.set(key, value)
    }
  })
  const text = query.toString()
  return text ? `?${text}` : ''
}

export const api = {
  url: API_URL,

  // GET /api/health
  getHealth: () => request('/api/health'),

  // ---------- Autentificare ----------
  login: (email, password) =>
    request('/api/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name, email, password) =>
    request('/api/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  me: () => request('/api/me'),
  logout: () => request('/api/logout', { method: 'POST' }),

  // GET /api/stats
  getStats: () => request('/api/stats'),

  // ---------- Proiecte ----------
  getProjects: () => request('/api/projects'),
  getProject: (id) => request(`/api/projects/${id}`),
  createProject: (project) =>
    request('/api/projects', { method: 'POST', body: JSON.stringify(project) }),
  updateProject: (id, project) =>
    request(`/api/projects/${id}`, { method: 'PUT', body: JSON.stringify(project) }),
  deleteProject: (id) => request(`/api/projects/${id}`, { method: 'DELETE' }),

  // ---------- Sarcini ----------
  // filters = { q, status, priority, projectId, overdue }
  getTasks: (filters) => request(`/api/tasks${toQueryString(filters)}`),
  createTask: (task) =>
    request('/api/tasks', { method: 'POST', body: JSON.stringify(task) }),
  updateTask: (id, task) =>
    request(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify(task) }),
  changeTaskStatus: (id, status) =>
    request(`/api/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteTask: (id) => request(`/api/tasks/${id}`, { method: 'DELETE' }),
}
