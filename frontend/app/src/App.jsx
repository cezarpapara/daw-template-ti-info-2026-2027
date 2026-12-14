import { Link, Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import AuthProvider from './components/AuthProvider.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import ToastProvider from './components/ToastProvider.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import ProjectsPage from './pages/ProjectsPage.jsx'
import ProjectDetailsPage from './pages/ProjectDetailsPage.jsx'
import TasksPage from './pages/TasksPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import { usePageTitle } from './hooks.js'
import './App.css'

function NotFoundPage() {
  usePageTitle('Pagina nu există')
  return (
    <section className="empty-state">
      <h1>Pagina nu există</h1>
      <p>Adresa accesată nu corespunde niciunei pagini.</p>
      <Link to="/" className="button">Înapoi la panou</Link>
    </section>
  )
}

// Rutele aplicatiei: fiecare adresa (URL) afiseaza o alta pagina.
//  - /login este publica;
//  - restul sunt "in interiorul" lui RequireAuth (doar pentru utilizatori logati)
//    si al lui Layout (acelasi antet si subsol).
function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAuth />}>
            <Route element={<Layout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/proiecte" element={<ProjectsPage />} />
              <Route path="/proiecte/:id" element={<ProjectDetailsPage />} />
              <Route path="/sarcini" element={<TasksPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </ToastProvider>
    </AuthProvider>
  )
}

export default App
