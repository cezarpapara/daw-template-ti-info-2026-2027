import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api.js'
import { usePageTitle } from '../hooks.js'
import { useToast } from '../toast.js'
import { useTaskActions } from '../useTaskActions.jsx'
import { STATUS_LABELS } from '../utils.js'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import ProjectForm from '../components/ProjectForm.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import TaskCard from '../components/TaskCard.jsx'

// Pagina unui proiect (/proiecte/:id): sarcinile impartite pe 3 coloane (tip Kanban)
function ProjectDetailsPage() {
  const { id } = useParams() // id-ul din adresa (URL)
  const showToast = useToast()
  const [project, setProject] = useState(null)
  const [projects, setProjects] = useState([])
  const [error, setError] = useState(null)
  const [editingProject, setEditingProject] = useState(false)
  usePageTitle(project?.name ?? 'Proiect')

  // useCallback: aceeasi functie intre randari, ca sa o putem pune in lista de dependinte a lui useEffect
  const loadProject = useCallback(() => {
    api.getProject(id)
      .then((data) => {
        setProject(data)
        setError(null)
      })
      .catch((err) => setError(err.message))
  }, [id])

  useEffect(() => {
    loadProject()
    api.getProjects().then(setProjects).catch(() => {})
  }, [loadProject])

  const taskActions = useTaskActions({
    projects,
    defaultProjectId: Number(id),
    onChanged: loadProject,
  })

  async function handleSaveProject(data) {
    await api.updateProject(id, data)
    showToast('Proiectul a fost modificat.')
    setEditingProject(false)
    loadProject()
  }

  if (error) {
    return (
      <>
        <BackLink />
        <div className="alert alert-error" role="alert">{error}</div>
      </>
    )
  }
  if (!project) return <p aria-busy="true">Se încarcă…</p>

  return (
    <>
      <BackLink />

      <div className="page-header">
        <div>
          <h1>{project.name}</h1>
          {project.description && <p className="subtitle">{project.description}</p>}
        </div>
        <div className="page-actions">
          <button type="button" className="button-secondary" onClick={() => setEditingProject(true)}>
            <Icon name="edit" /> Editează
          </button>
          <button type="button" onClick={taskActions.openCreate}>
            <Icon name="plus" /> Sarcină nouă
          </button>
        </div>
      </div>

      <div className="card project-summary">
        <div className="project-card-progress">
          <span>{project.doneCount} din {project.taskCount} sarcini finalizate</span>
          <strong>{project.progress}%</strong>
        </div>
        <ProgressBar value={project.progress} label={`Progres ${project.name}`} />
      </div>

      {/* Tabla: cate o coloana pentru fiecare status. Pe telefon coloanele stau una sub alta. */}
      <div className="board">
        {Object.entries(STATUS_LABELS).map(([status, label]) => {
          const tasks = project.tasks.filter((task) => task.status === status)
          return (
            <section key={status} className={`board-column column-${status}`} aria-labelledby={`col-${status}`}>
              <h2 id={`col-${status}`} className="board-column-title">
                {label} <span className="count">{tasks.length}</span>
              </h2>
              {tasks.length === 0 && <p className="muted board-empty">Nicio sarcină.</p>}
              <ul className="task-list">
                {tasks.map((task) => (
                  <li key={task.id}>
                    <TaskCard
                      task={task}
                      showProject={false}
                      onStatusChange={taskActions.changeStatus}
                      onEdit={taskActions.openEdit}
                      onDelete={taskActions.askDelete}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      {taskActions.dialogs}

      <Modal open={editingProject} title="Editează proiectul" onClose={() => setEditingProject(false)}>
        <ProjectForm project={project} onSubmit={handleSaveProject} onCancel={() => setEditingProject(false)} />
      </Modal>
    </>
  )
}

function BackLink() {
  return (
    <p>
      <Link to="/proiecte" className="text-link back-link">
        <Icon name="back" size={18} /> Toate proiectele
      </Link>
    </p>
  )
}

export default ProjectDetailsPage
