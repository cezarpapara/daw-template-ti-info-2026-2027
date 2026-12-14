import { useState } from 'react'

// Formular pentru adaugarea / editarea unui proiect
function ProjectForm({ project, onSubmit, onCancel }) {
  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await onSubmit({ name, description })
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="field">
        <label htmlFor="project-name">Nume <span aria-hidden="true">*</span></label>
        <input
          id="project-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          maxLength={100}
          data-autofocus
          autoComplete="off"
        />
      </div>

      <div className="field">
        <label htmlFor="project-description">Descriere</label>
        <textarea
          id="project-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={3}
        />
      </div>

      <div className="form-actions">
        <button type="button" className="button-secondary" onClick={onCancel}>Anulează</button>
        <button type="submit" disabled={saving}>
          {saving ? 'Se salvează…' : project ? 'Salvează modificările' : 'Creează proiectul'}
        </button>
      </div>
    </form>
  )
}

export default ProjectForm
