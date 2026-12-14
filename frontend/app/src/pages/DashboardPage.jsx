import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import { usePageTitle } from '../hooks.js'
import { dueLabel, formatDate } from '../utils.js'
import Icon from '../components/Icon.jsx'
import ProgressBar from '../components/ProgressBar.jsx'

// Pagina principala: statistici, progresul proiectelor si termenele apropiate
function DashboardPage() {
  usePageTitle('Panou')
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(null)

  // useEffect cu [] -> ruleaza o singura data, cand pagina apare pe ecran
  useEffect(() => {
    api.getStats()
      .then((data) => setStats(data))
      .catch((err) => setError(err.message))
  }, [])

  // data de azi, calculata o singura data (la prima afisare a paginii)
  const [today] = useState(() =>
    new Date().toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'long' }),
  )

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Panou</h1>
          <p className="subtitle">Astăzi este {today}.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <strong>Nu s-au putut încărca datele.</strong> {error}
          <p>Porniți backend-ul din folderul principal al proiectului: <code>docker compose -f backend/compose.yaml up -d</code></p>
        </div>
      )}

      {!stats && !error && <p aria-busy="true">Se încarcă…</p>}

      {stats && (
        <>
          {/* Fiecare card este un link catre lista de sarcini deja filtrata */}
          <section aria-labelledby="stats-title">
            <h2 id="stats-title" className="visually-hidden">Statistici</h2>
            <ul className="stats-grid">
              <StatCard to="/sarcini" label="Total sarcini" value={stats.totalTasks} />
              <StatCard to="/sarcini?status=todo" label="De făcut" value={stats.byStatus.todo} tone="todo" />
              <StatCard to="/sarcini?status=in_progress" label="În lucru" value={stats.byStatus.in_progress} tone="in_progress" />
              <StatCard to="/sarcini?status=done" label="Finalizate" value={stats.byStatus.done} tone="done" />
              <StatCard to="/sarcini?overdue=1" label="Întârziate" value={stats.overdue} tone="overdue" />
            </ul>
          </section>

          <div className="dashboard-grid">
            <section className="card" aria-labelledby="progress-title">
              <h2 id="progress-title">Progres general</h2>
              <p className="big-number">{stats.completion}%</p>
              <ProgressBar value={stats.completion} label="Progres general" />
              <p className="muted">
                {stats.byStatus.done} din {stats.totalTasks} sarcini finalizate
              </p>

              <h3 className="section-subtitle">Pe proiecte</h3>
              {stats.projects.length === 0 && <p className="muted">Nu există proiecte încă.</p>}
              <ul className="project-progress-list">
                {stats.projects.map((project) => (
                  <li key={project.id}>
                    <div className="project-progress-head">
                      <Link to={`/proiecte/${project.id}`}>{project.name}</Link>
                      <span className="muted">{project.doneCount}/{project.taskCount}</span>
                    </div>
                    <ProgressBar value={project.progress} label={`Progres ${project.name}`} />
                  </li>
                ))}
              </ul>
            </section>

            <section className="card" aria-labelledby="upcoming-title">
              <h2 id="upcoming-title">Termene apropiate</h2>
              {stats.upcoming.length === 0 && (
                <p className="muted">Nicio sarcină nefinalizată cu termen. Bravo!</p>
              )}
              <ul className="upcoming-list">
                {stats.upcoming.map((task) => (
                  <li key={task.id} className={task.overdue ? 'is-overdue' : ''}>
                    <div>
                      <span className="upcoming-title">{task.title}</span>
                      <span className="muted"> · {task.project.name}</span>
                    </div>
                    <span className={`badge ${task.overdue ? 'badge-overdue' : ''}`}>
                      <Icon name={task.overdue ? 'alert' : 'calendar'} size={14} />
                      <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time>
                      <span className="due-hint">· {dueLabel(task.dueDate)}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <Link to="/sarcini" className="text-link">Vezi toate sarcinile →</Link>
            </section>
          </div>
        </>
      )}
    </>
  )
}

// Componenta mica, folosita doar in aceasta pagina
function StatCard({ to, label, value, tone = 'total' }) {
  return (
    <li>
      <Link to={to} className={`stat-card stat-${tone}`}>
        <span className="stat-value">{value}</span>
        <span className="stat-label">{label}</span>
      </Link>
    </li>
  )
}

export default DashboardPage
