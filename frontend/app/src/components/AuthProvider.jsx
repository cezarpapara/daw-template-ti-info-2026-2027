import { useEffect, useState } from 'react'
import { api, getToken, removeToken, saveToken } from '../api.js'
import { AuthContext } from '../auth.js'

// Pastreaza utilizatorul logat si il pune la dispozitia intregii aplicatii (prin context).
function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // La pornire: daca exista un token salvat, verificam intai la backend daca mai este valid
  const [loading, setLoading] = useState(() => getToken() !== null)

  useEffect(() => {
    if (!getToken()) return
    api.me() // GET /api/me
      .then((data) => setUser(data))
      .catch(() => removeToken()) // token invalid -> il stergem
      .finally(() => setLoading(false))
  }, [])

  async function login(email, password) {
    const data = await api.login(email, password) // { token, user }
    saveToken(data.token)
    setUser(data.user)
  }

  async function register(name, email, password) {
    const data = await api.register(name, email, password)
    saveToken(data.token)
    setUser(data.user)
  }

  async function logout() {
    try {
      await api.logout() // backend-ul sterge token-ul din baza de date
    } finally {
      removeToken()
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
