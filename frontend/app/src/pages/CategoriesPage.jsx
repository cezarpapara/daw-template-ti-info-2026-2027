import { useEffect, useState } from 'react'
import { api } from '../api.js'

// Pagina Categorii: lista categoriilor + formular de adaugare
function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(null)
  const [editName, setEditName] = useState('')

  // Incarca lista de categorii de la backend
  function loadCategories() {
    api.getCategories()
      .then((data) => setCategories(data))
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    loadCategories()
  }, [])

  // Trimite formularul: POST /api/categories
  async function handleSubmit(event) {
    event.preventDefault() // opreste reincarcarea paginii
    try {
      await api.createCategory({ name })
      setName('')
      setError(null)
      loadCategories()
    } catch (err) {
      setError(err.message)
    }
  }

  async function saveEdit(event) {
    event.preventDefault()
    try {
      await api.updateCategory(editing.id, { name: editName })
      setEditing(null)
      setError(null)
      loadCategories()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(category) {
    if (!window.confirm(`Ștergeți categoria „${category.name}”?`)) return
    try {
      await api.deleteCategory(category.id)
      loadCategories()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">Organizare</span>
          <h1>Categorii</h1>
          <p className="subtitle">Structurați produsele în grupuri clare.</p>
        </div>
      </div>

      {error && <div className="status status-error">{error}</div>}

      <section className="card form-card">
        <h2>Adaugă o categorie</h2>
        <form onSubmit={handleSubmit} className="form">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Numele categoriei"
            required
          />
          <button type="submit">Adaugă</button>
        </form>
      </section>

      <section className="card">
        <h2>Lista categoriilor</h2>
        {categories.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nume</th>
                  <th>Număr produse</th>
                  <th>Acțiuni</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td><span className="id-pill">#{category.id}</span></td>
                    <td><strong>{category.name}</strong></td>
                    <td><span className="count-pill">{category.productCount}</span></td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="button-secondary-small" onClick={() => { setEditing(category); setEditName(category.name) }}>Editează</button>
                        <button type="button" className="button-danger" onClick={() => handleDelete(category)}>Șterge</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">Nu există categorii.</p>
        )}
      </section>
      {editing && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setEditing(null)}>
          <section className="edit-modal" role="dialog" aria-modal="true" aria-label="Editare categorie">
            <h2>Editează categoria</h2>
            <form onSubmit={saveEdit} className="form">
              <input value={editName} onChange={(event) => setEditName(event.target.value)} required />
              <div className="modal-actions">
                <button type="button" className="button-secondary-small" onClick={() => setEditing(null)}>Anulează</button>
                <button type="submit">Salvează</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  )
}

export default CategoriesPage
