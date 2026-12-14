import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth.js'

// "Poarta" paginilor protejate: daca nu esti logat, te trimite la /login.
// Retinem pagina ceruta (state.from), ca dupa login sa revenim exact acolo.
function RequireAuth() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <p className="container" aria-busy="true">Se încarcă…</p>
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }

  // Outlet = pagina "copil" din rute (aici: Layout cu toate paginile aplicatiei)
  return <Outlet />
}

export default RequireAuth
