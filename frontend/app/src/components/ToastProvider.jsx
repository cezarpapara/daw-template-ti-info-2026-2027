import { useCallback, useState } from 'react'
import { ToastContext } from '../toast.js'

// Afiseaza notificari scurte ("Sarcina a fost adaugata") in coltul ecranului.
// Zona are aria-live="polite": cititorul de ecran anunta mesajul nou
// fara sa intrerupa ce citeste utilizatorul in acel moment.
function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((current) => [...current, { id, message, type }])
    // notificarea dispare singura dupa 4 secunde
    setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 4000)
  }, [])

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="toast-region" aria-live="polite" role="status">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export default ToastProvider
