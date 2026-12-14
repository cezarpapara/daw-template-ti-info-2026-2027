import { useState } from 'react'
import { PRIORITY_LABELS, STATUS_LABELS } from '../utils.js'

// Formular folosit si pentru adaugare, si pentru editare.
//  task       -> sarcina de editat (sau null pentru o sarcina noua)
//  projects   -> lista proiectelor, pentru campul "Proiect"
//  projectId  -> proiectul ales implicit (ex: cand adaugam din pagina unui proiect)
//  onSubmit   -> functie async care trimite datele la backend
function TaskForm({ task, projects, projectId, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    projectId: String(task?.project.id ?? projectId ?? projects[0]?.id ?? ''),
    status: task?.status ?? 'todo',
    priority: task?.priority ?? 'medium',
    dueDate: task?.dueDate ?? '',
  })
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  // Un singur handler pentru toate campurile: foloseste atributul "name" al campului
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault() // opreste reincarcarea paginii
    setSaving(true)
    setError(null)
    try {
      await onSubmit({ ...form, projectId: Number(form.projectId) })
    } catch (err) {
      setError(err.message) // ex: "Titlul sarcinii este obligatoriu." (venit de la backend)
      setSaving(false)
    }
  }

  if (projects.length === 0) {
    return <p>Creați mai întâi un proiect, apoi puteți adăuga sarcini în el.</p>
  }

  // Fiecare camp are <label htmlFor> legat de id-ul campului:
  // click pe eticheta pune focus in camp, iar cititorul de ecran citeste eticheta.
  return (
    <form onSubmit={handleSubmit} className="form">
      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="field">
        <label htmlFor="task-title">Titlu <span aria-hidden="true">*</span></label>
        <input
          id="task-title"
          name="title"
          value={form.title}
          onChange={handleChange}
          required
          maxLength={150}
          data-autofocus
          autoComplete="off"
        />
      </div>

      <div className="field">
        <label htmlFor="task-description">Descriere</label>
        <textarea
          id="task-description"
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={3}
        />
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="task-project">Proiect</label>
          <select id="task-project" name="projectId" value={form.projectId} onChange={handleChange} required>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="task-due">Termen</label>
          <input id="task-due" name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="task-status">Status</label>
          <select id="task-status" name="status" value={form.status} onChange={handleChange}>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="task-priority">Prioritate</label>
          <select id="task-priority" name="priority" value={form.priority} onChange={handleChange}>
            {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="button-secondary" onClick={onCancel}>Anulează</button>
        <button type="submit" disabled={saving}>
          {saving ? 'Se salvează…' : task ? 'Salvează modificările' : 'Adaugă sarcina'}
        </button>
      </div>
    </form>
  )
}

export default TaskForm
