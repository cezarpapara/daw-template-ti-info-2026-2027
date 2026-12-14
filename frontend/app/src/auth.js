import { createContext, useContext } from 'react'

// Contextul de autentificare: orice componenta poate afla cine este logat
// si poate apela login / register / logout, prin useAuth().
export const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}
