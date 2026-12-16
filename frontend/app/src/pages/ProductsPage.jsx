import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../api.js'

const emptyForm = { name: '', description: '', price: '', categoryId: '' }

function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState(
    () => searchParams.get('categoryId') || ''
  )
  const [sort, setSort] = useState('name_asc')
  const [reloadTick, setReloadTick] = useState(0)
  const [categories, setCategories] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    api.getCategories()
      .then((data) => setCategories(data))
      .catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    const paramCategory = searchParams.get('categoryId') || ''
    if (paramCategory !== filterCategory) {
      setFilterCategory(paramCategory)
    }
  }, [searchParams])

  useEffect(() => {
    let ignore = false

    const timer = setTimeout(() => {
      setLoading(true)
      api.getProducts({ search, categoryId: filterCategory, sort })
        .then((data) => {
          if (!ignore) {
            setProducts(data)
            setError(null)
          }
        })
        .catch((err) => {
          if (!ignore) setError(err.message)
        })
        .finally(() => {
          if (!ignore) setLoading(false)
        })
    }, 250)

    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [search, filterCategory, sort, reloadTick])

  function handleCategoryFilterChange(value) {
    setFilterCategory(value)
    if (value) {
      setSearchParams({ categoryId: value })
    } else {
      setSearchParams({})
    }
  }

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)
    try {
      await api.createProduct({
        name: form.name,
        description: form.description,
        price: form.price,
        categoryId: Number(form.categoryId),
      })
      setForm(emptyForm)
      setShowForm(false)
      setSuccess('Produsul a fost adăugat în catalog.')
      setReloadTick((n) => n + 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Sigur vrei să ștergi produsul "${product.name}"?`)) {
      return
    }
    setError(null)
    setSuccess(null)
    try {
      await api.deleteProduct(product.id)
      setSuccess(`Produsul "${product.name}" a fost șters.`)
      setReloadTick((n) => n + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  const hasFilters =
    search !== '' || filterCategory !== '' || sort !== 'name_asc'

  function resetFilters() {
    setSearch('')
    setFilterCategory('')
    setSort('name_asc')
    setSearchParams({})
  }

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title-row">
            <h1>Produse</h1>
            <span className="pill pill-blue">{products.length} afișate</span>
          </div>
          <p className="subtitle">
            Explorează catalogul, filtrează după categorie sau sortează după preț și rating.
          </p>
        </div>

        <button
          type="button"
          className={showForm ? 'button-secondary' : ''}
          onClick={() => setShowForm((open) => !open)}
        >
          {showForm ? 'Închide formularul' : '+ Produs nou'}
        </button>
      </div>

      {error && <div className="status status-error">{error}</div>}
      {success && <div className="status status-ok">{success}</div>}

      {showForm && (
        <section className="card">
          <h2>Adaugă un produs nou</h2>
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-field">
              <label htmlFor="prod-name">Nume produs</label>
              <input
                id="prod-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Ex: Tastatură mecanică"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="prod-price">Preț (lei)</label>
              <input
                id="prod-price"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="Ex: 249.99"
                type="number"
                step="0.01"
                min="0"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="prod-category">Categorie</label>
              <select
                id="prod-category"
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                required
              >
                <option value="">Alege categoria</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="prod-desc">Descriere (opțional)</label>
              <input
                id="prod-desc"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Scurtă descriere a produsului"
              />
            </div>

            <div className="form-grid-full form-actions">
              <button type="submit" disabled={submitting}>
                {submitting ? 'Se salvează...' : 'Salvează produsul'}
              </button>
              <button
                type="button"
                className="button-secondary"
                onClick={() => setShowForm(false)}
              >
                Anulează
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="card">
        <div className="filter-bar">
          <input
            type="search"
            placeholder="Caută după nume sau descriere…"
            aria-label="Caută produse"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            aria-label="Filtrează după categorie"
            value={filterCategory}
            onChange={(event) => handleCategoryFilterChange(event.target.value)}
          >
            <option value="">Toate categoriile</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Sortează produsele"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="name_asc">Nume (A → Z)</option>
            <option value="name_desc">Nume (Z → A)</option>
            <option value="price_asc">Preț crescător</option>
            <option value="price_desc">Preț descrescător</option>
            <option value="rating_desc">Cele mai bine cotate</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              className="button-secondary"
              onClick={resetFilters}
            >
              Resetează
            </button>
          )}
        </div>

        <div className="filter-meta">
          <span>
            {loading
              ? 'Se actualizează lista...'
              : `${products.length} ${
                  products.length === 1 ? 'produs găsit' : 'produse găsite'
                }`}
          </span>
        </div>
      </section>

      {!loading && products.length === 0 ? (
        <div className="empty-state">
          <strong>Niciun produs găsit.</strong>
          <p>
            {hasFilters
              ? 'Încearcă să modifici filtrele sau să resetezi căutarea.'
              : 'Apasă pe „+ Produs nou” pentru a adăuga primul produs.'}
          </p>
        </div>
      ) : (
        <section className="products-grid">
          {products.map((product) => (
            <article key={product.id} className="product-card">
              <div>
                <div className="product-card-top">
                  <span className="pill pill-blue">
                    {product.category.name}
                  </span>

                  {product.averageRating !== null ? (
                    <span className="pill pill-star">
                      ★ {product.averageRating.toFixed(1)} ({product.reviewCount})
                    </span>
                  ) : (
                    <span className="pill pill-muted">Fără recenzii</span>
                  )}
                </div>

                <h3 className="product-card-title" style={{ marginTop: 12 }}>
                  <Link to={`/produse/${product.id}`}>{product.name}</Link>
                </h3>

                <p className="product-card-desc">
                  {product.description || 'Fără descriere adăugată momentan.'}
                </p>
              </div>

              <div className="product-card-footer">
                <div className="product-price">
                  {product.price} <span>lei</span>
                </div>

                <div className="product-card-actions">
                  <Link
                    to={`/produse/${product.id}`}
                    className="button-link button-sm"
                  >
                    Detalii
                  </Link>
                  <button
                    type="button"
                    className="button-danger-soft"
                    onClick={() => handleDelete(product)}
                  >
                    Șterge
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  )
}

export default ProductsPage