import { useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../auth.js'
import { usePageTitle } from '../hooks.js'
import Icon from '../components/Icon.jsx'

// Pagina de autentificare: acelasi formular pentru "Intrare in cont" si "Cont nou"
function LoginPage() {
  const { user, login, register } = useAuth()
  const location = useLocation()
  const [mode, setMode] = useState('login') // 'login' sau 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const isRegister = mode === 'register'
  usePageTitle(isRegister ? 'Cont nou' : 'Autentificare')

  // Logat (imediat dupa login reusit sau venit aici deja logat) ->
  // mergem la pagina ceruta initial (retinuta de RequireAuth) sau la panou
  if (user) {
    return <Navigate to={location.state?.from ?? '/'} replace />
  }

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function switchMode() {
    setMode(isRegister ? 'login' : 'register')
    setError(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (isRegister) {
        await register(form.name, form.email, form.password)
      } else {
        await login(form.email, form.password)
      }
      // login reusit -> user devine diferit de null -> componenta se redeseneaza
      // si redirectioneaza singura (vezi "if (user)" de mai sus)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <main className="auth-page" id="main">
      <div className="auth-card card">
        <div className="auth-brand">
          <span className="logo-mark" aria-hidden="true"><Icon name="check" size={18} /></span>
          <span>Task Manager</span>
        </div>

        <h1>{isRegister ? 'Creați un cont' : 'Autentificare'}</h1>
        <p className="subtitle">
          {isRegister ? 'Completați datele pentru un cont nou.' : 'Intrați în cont pentru a vă vedea sarcinile.'}
        </p>

        <form onSubmit={handleSubmit} className="form">
          {error && <p className="form-error" role="alert">{error}</p>}

          {isRegister && (
            <div className="field">
              <label htmlFor="auth-name">Nume</label>
              <input id="auth-name" name="name" value={form.name} onChange={handleChange} required autoComplete="name" />
            </div>
          )}

          {/* type="email" + autoComplete: tastatura potrivita pe telefon si completare automata din browser */}
          <div className="field">
            <label htmlFor="auth-email">Email</label>
            <input id="auth-email" name="email" type="email" value={form.email} onChange={handleChange} required autoComplete="email" />
          </div>

          <div className="field">
            <label htmlFor="auth-password">Parolă</label>
            <input
              id="auth-password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              minLength={isRegister ? 8 : undefined}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              aria-describedby={isRegister ? 'password-hint' : undefined}
            />
            {isRegister && <p id="password-hint" className="field-hint">Cel puțin 8 caractere.</p>}
          </div>

          <button type="submit" disabled={busy} className="button-block">
            {busy ? 'Se trimite…' : isRegister ? 'Creează contul' : 'Intră în cont'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Aveți deja cont?' : 'Nu aveți cont?'}{' '}
          <button type="button" className="link-button" onClick={switchMode}>
            {isRegister ? 'Autentificați-vă' : 'Creați unul'}
          </button>
        </p>

        {!isRegister && (
          <p className="auth-demo muted">
            Cont demo: <strong>demo@example.com</strong> / <strong>demo1234</strong>
          </p>
        )}
      </div>
    </main>
  )
}

export default LoginPage
