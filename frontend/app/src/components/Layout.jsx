import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import Icon from './Icon.jsx'
import { useTheme } from '../hooks.js'
import { useAuth } from '../auth.js'
import { api } from '../api.js'

// Structura comuna a tuturor paginilor: antet cu meniu + continut + subsol
function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [theme, toggleTheme] = useTheme()
  const { user, logout } = useAuth()
  const location = useLocation()
  const mainRef = useRef(null)
  const previousPath = useRef(location.pathname)

  // La schimbarea paginii: muta focusul pe continut.
  // Astfel, cine navigheaza cu tastatura / cititor de ecran afla ca pagina s-a schimbat.
  // (La prima incarcare a aplicatiei nu mutam focusul: adresa nu s-a schimbat.)
  useEffect(() => {
    if (previousPath.current === location.pathname) return
    previousPath.current = location.pathname
    mainRef.current?.focus()
  }, [location.pathname])

  // NavLink adauga automat clasa "active" si aria-current="page" pe link-ul paginii curente
  const links = [
    { to: '/', label: 'Panou', icon: 'home', end: true },
    { to: '/proiecte', label: 'Proiecte', icon: 'folder' },
    { to: '/sarcini', label: 'Sarcini', icon: 'list' },
  ]

  return (
    <div className="app">
      {/* Primul element din pagina: permite celor care folosesc tastatura sa sara peste meniu */}
      <a href="#main" className="skip-link">Sari la conținut</a>

      <header className="header">
        <div className="header-inner">
          <NavLink to="/" className="logo" aria-label="Task Manager, pagina principală">
            <span className="logo-mark" aria-hidden="true"><Icon name="check" size={18} /></span>
            <span>Task Manager</span>
          </NavLink>

          {/* Butonul "hamburger" apare doar pe ecrane mici (vezi CSS) */}
          <button
            type="button"
            className="button-icon menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            aria-label={menuOpen ? 'Închide meniul' : 'Deschide meniul'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>

          <nav id="main-nav" className={`nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Meniu principal">
            {links.map((link) => (
              // click pe un link -> inchide meniul de pe telefon
              <NavLink key={link.to} to={link.to} end={link.end} onClick={() => setMenuOpen(false)}>
                <Icon name={link.icon} size={18} />
                {link.label}
              </NavLink>
            ))}
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-pressed={theme === 'dark'}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
              {theme === 'dark' ? 'Temă luminoasă' : 'Temă întunecată'}
            </button>
            <div className="user-menu">
              <span className="user-name" title={user.email}>{user.name}</span>
              <button type="button" className="theme-toggle" onClick={logout}>
                <Icon name="logout" size={18} />
                Ieșire
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* tabIndex=-1: elementul poate primi focus din cod, dar nu intra in ordinea Tab */}
      <main id="main" ref={mainRef} tabIndex={-1} className="container">
        <Outlet />
      </main>

      <footer className="footer">
        <p>
          Proiect Programare Web 2026–2027 · React + Symfony + PostgreSQL ·{' '}
          <a href={`${api.url}/api/doc`} target="_blank" rel="noreferrer">
            Documentația API<span className="visually-hidden"> (se deschide într-o filă nouă)</span>
          </a>
        </p>
      </footer>
    </div>
  )
}

export default Layout
