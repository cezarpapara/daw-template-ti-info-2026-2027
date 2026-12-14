import { createContext, useContext } from 'react'

// Context = o valoare "globala" la care au acces toate componentele din interiorul
// unui Provider, fara sa o trimitem prin props din parinte in copil.
// Aici: functia showToast(mesaj), folosita in orice pagina pentru notificari.
export const ToastContext = createContext(() => {})

export function useToast() {
  return useContext(ToastContext)
}
