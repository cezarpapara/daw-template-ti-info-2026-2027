import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../api.js'
import { useDebounce, usePageTitle } from '../hooks.js'
import { useTaskActions } from '../useTaskActions.jsx'
import { PRIORITY_LABELS, STATUS_LABELS } from '../utils.js'
import Icon from '../components/Icon.jsx'
import TaskCard from '../components/TaskCard.jsx'

// Pagina Sarcini: toate sarcinile, cu cautare si filtre.
// Filtrele sunt pastrate in adresa (ex: /sarcini?status=todo&priority=high),
// deci pagina poate fi salvata in bookmark sau trimisa cuiva cu filtrele aplicate.
function TasksPage() {
  usePageTitle('Sarcini')
  const [searchParams, setSearchParams] = useSearchParams()
  const [tasks, setTasks] = useState(null)
  const [projects, setProjects] = useState([])
  const [error, setError] = useState(null)

  // Valorile filtrelor, citite din URL
  const filters = {
    status: searchParams.get('status') ?? '',
    priority: searchParams.get('priority') ?? '',
    projectId: searchParams.get('projectId') ?? '',
    overdue: searchParams.get('overdue') ?? '',
  }
  // Textul cautat il tinem separat, ca sa putem astepta 300ms dupa ultima tasta
  const [search, setSearch] = useState(searchParams.get('q') ?? '')
  const debouncedSearch = useDebounce(search)

  const { status, priority, projectId, overdue } = filters
  const loadTasks = useCallback(() => {
    api.getTasks({ q: debouncedSearch, status, priority, projectId, overdue })
      .then((data) => {
        setTasks(data)
        setError(null)
      })
      .catch((err) => setError(err.message))
  }, [debouncedSearch, status, priority, projectId, overdue])

  // Reincarca lista ori de cate ori se schimba un filtru
  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  useEffect(() => {
    api.getProjects().then(setProjects).catch(() => {})
  }, [])

  const taskActions = useTaskActions({ projects, onChanged: loadTasks })

  // Schimba un filtru in URL (valoarea goala il sterge)
  function setFilter(name, value) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(name, value)
    else next.delete(name)
    setSearchParams(next, { replace: true })
  }

  function handleSearchChange(event) {
    setSearch(event.target.value)
    setFilter('q', event.target.value)
  }

  function resetFilters() {
    setSearch('')
    setSearchParams({}, { replace: true })
  }

  const hasFilters = search || status || priority || projectId || overdue

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Sarcini</h1>
          <p className="subtitle">Toate sarcinile din toate proiectele.</p>
        </div>
        <button type="button" onClick={taskActions.openCreate}>
          <Icon name="plus" /> Sarcină nouă
        </button>
      </div>

      {/* role="search" anunta cititorului de ecran ca aceasta zona este pentru cautare */}
      <form className="card filters" role="search" onSubmit={(event) => event.preventDefault()}>
        <div className="field field-search">
          <label htmlFor="filter-q">Caută</label>
          <div className="input-with-icon">
            <Icon name="search" size={18} />
            <input
              id="filter-q"
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Titlu sau descriere…"
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="filter-project">Proiect</label>
          <select id="filter-project" value={projectId} onChange={(event) => setFilter('projectId', event.target.value)}>
            <option value="">Toate</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="filter-status">Status</label>
          <select id="filter-status" value={status} onChange={(event) => setFilter('status', event.target.value)}>
            <option value="">Toate</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="filter-priority">Prioritate</label>
          <select id="filter-priority" value={priority} onChange={(event) => setFilter('priority', event.target.value)}>
            <option value="">Toate</option>
            {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div className="filters-footer">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={overdue === '1'}
              onChange={(event) => setFilter('overdue', event.target.checked ? '1' : '')}
            />
            Doar sarcinile întârziate
          </label>
          {hasFilters && (
            <button type="button" className="button-secondary button-small" onClick={resetFilters}>
              Resetează filtrele
            </button>
          )}
        </div>
      </form>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {/* aria-live: cand se schimba numarul de rezultate, cititorul de ecran il anunta */}
      <p className="results-count" aria-live="polite">
        {tasks && (tasks.length === 1 ? '1 sarcină găsită' : `${tasks.length} sarcini găsite`)}
      </p>

      {!tasks && !error && <p aria-busy="true">Se încarcă…</p>}

      {tasks?.length === 0 && (
        <div className="empty-state">
          <p>{hasFilters ? 'Nicio sarcină nu corespunde filtrelor.' : 'Nu există sarcini încă.'}</p>
        </div>
      )}

      <ul className="task-grid">
        {tasks?.map((task) => (
          <li key={task.id}>
            <TaskCard
              task={task}
              onStatusChange={taskActions.changeStatus}
              onEdit={taskActions.openEdit}
              onDelete={taskActions.askDelete}
            />
          </li>
        ))}
      </ul>

      {taskActions.dialogs}
    </>
  )
}

export default TasksPage
