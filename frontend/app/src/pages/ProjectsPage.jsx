import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import { usePageTitle } from '../hooks.js'
import { useToast } from '../toast.js'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import ProjectForm from '../components/ProjectForm.jsx'
import ProgressBar from '../components/ProgressBar.jsx'

// Pagina Proiecte: lista proiectelor (carduri), adaugare, editare, stergere
function ProjectsPage() {
  usePageTitle('Proiecte')
  const showToast = useToast()
  const [projects, setProjects] = useState(null) // null = inca se incarca
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(null)   // null / 'new' / proiectul editat
  const [deleting, setDeleting] = useState(null)

  function loadProjects() {
    api.getProjects()
      .then((data) => setProjects(data))
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    loadProjects()
  }, [])

  // POST /api/projects sau PUT /api/projects/{id}
  async function handleSave(data) {
    if (editing === 'new') {
      await api.createProject(data)
      showToast('Proiectul a fost creat.')
    } else {
      await api.updateProject(editing.id, data)
      showToast('Proiectul a fost modificat.')
    }
    setEditing(null)
    loadProjects()
  }

  // DELETE /api/projects/{id}
  async function handleDelete() {
    try {
      await api.deleteProject(deleting.id)
      showToast('Proiectul a fost șters.')
      loadProjects()
    } catch (err) {
      showToast(err.message, 'error')
    }
    setDeleting(null)
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Proiecte</h1>
          <p className="subtitle">Grupați sarcinile pe proiecte și urmăriți progresul fiecăruia.</p>
        </div>
        <button type="button" onClick={() => setEditing('new')}>
          <Icon name="plus" /> Proiect nou
        </button>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {!projects && !error && <p aria-busy="true">Se încarcă…</p>}

      {projects?.length === 0 && (
        <div className="empty-state">
          <p>Nu aveți încă niciun proiect.</p>
          <button type="button" onClick={() => setEditing('new')}>Creați primul proiect</button>
        </div>
      )}

      {projects?.length > 0 && (
        <ul className="card-grid">
          {projects.map((project) => (
            <li key={project.id}>
              <article className="card project-card">
                <h2 className="project-card-title">
                  <Link to={`/proiecte/${project.id}`}>{project.name}</Link>
                </h2>
                <p className="muted project-card-description">{project.description || 'Fără descriere.'}</p>

                <div className="project-card-progress">
                  <span>{project.doneCount} din {project.taskCount} sarcini finalizate</span>
                  <strong>{project.progress}%</strong>
                </div>
                <ProgressBar value={project.progress} label={`Progres ${project.name}`} />

                <div className="project-card-actions">
                  <Link to={`/proiecte/${project.id}`} className="text-link">Deschide</Link>
                  <div className="icon-buttons">
                    <button type="button" className="button-icon" onClick={() => setEditing(project)} aria-label={`Editează proiectul „${project.name}”`} title="Editează">
                      <Icon name="edit" />
                    </button>
                    <button type="button" className="button-icon button-icon-danger" onClick={() => setDeleting(project)} aria-label={`Șterge proiectul „${project.name}”`} title="Șterge">
                      <Icon name="trash" />
                    </button>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      <Modal open={editing !== null} title={editing === 'new' ? 'Proiect nou' : 'Editează proiectul'} onClose={() => setEditing(null)}>
        <ProjectForm
          project={editing === 'new' ? null : editing}
          onSubmit={handleSave}
          onCancel={() => setEditing(null)}
        />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="Ștergeți proiectul?"
        message={`Proiectul „${deleting?.name ?? ''}” și toate cele ${deleting?.taskCount ?? 0} sarcini ale lui vor fi șterse definitiv.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  )
}

export default ProjectsPage
