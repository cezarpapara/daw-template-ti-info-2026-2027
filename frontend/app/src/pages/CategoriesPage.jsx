import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'

function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  function loadCategories() {
    setLoading(true)
    api.getCategories()
      .then((data) => setCategories(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadCategories()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)
    try {
      await api.createCategory({ name })
      setName('')
      setSuccess('Categoria a fost adăugată.')
      loadCategories()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(category) {
    if (!window.confirm(`Sigur vrei să ștergi categoria "${category.name}"?`)) {
      return
    }

    setDeletingId(category.id)
    setError(null)
    setSuccess(null)
    try {
      await api.deleteCategory(category.id)
      setSuccess(`Categoria "${category.name}" a fost ștearsă.`)
      loadCategories()
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title-row">
            <h1>Categorii</h1>
            <span className="pill pill-blue">{categories.length} total</span>
          </div>
          <p className="subtitle">
            Organizează catalogul de produse și gestionează categoriile disponibile.
          </p>
        </div>
      </div>

      {error && <div className="status status-error">{error}</div>}
      {success && <div className="status status-ok">{success}</div>}

      <section className="card">
        <h2>Adaugă o categorie nouă</h2>
        <form onSubmit={handleSubmit} className="form">
          <input
            className="form-inline-grow"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex: Accesorii, Electrocasnice, Gaming..."
            required
          />
          <button type="submit" disabled={submitting}>
            {submitting ? 'Se adaugă...' : '+ Adaugă categorie'}
          </button>
        </form>
      </section>

      {loading && categories.length === 0 ? (
        <p className="muted">Se încarcă categoriile...</p>
      ) : categories.length === 0 ? (
        <div className="empty-state">
          <strong>Nu există categorii încă.</strong>
          <p>Folosește formularul de mai sus pentru a crea prima categorie.</p>
        </div>
      ) : (
        <section className="category-grid">
          {categories.map((category) => (
            <article key={category.id} className="category-card">
              <div className="category-card-head">
                <div className="category-avatar" aria-hidden="true">
                  {category.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="category-card-title">{category.name}</h3>
                  <span className="category-card-id">ID #{category.id}</span>
                </div>
              </div>

              <div>
                <span
                  className={`pill ${
                    category.productCount > 0 ? 'pill-blue' : 'pill-muted'
                  }`}
                >
                  {category.productCount}{' '}
                  {category.productCount === 1 ? 'produs' : 'produse'}
                </span>
              </div>

              <div className="category-card-footer">
                <Link
                  to={`/produse?categoryId=${category.id}`}
                  className="link-action"
                >
                  Vezi produsele &rarr;
                </Link>
                <button
                  type="button"
                  className="button-danger-soft"
                  disabled={deletingId === category.id}
                  onClick={() => handleDelete(category)}
                >
                  {deletingId === category.id ? 'Se șterge...' : 'Șterge'}
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  )
}

export default CategoriesPage