import { useEffect, useState } from 'react'
import { getReviews, createReview, updateReview, deleteReview } from '../api'

const EMPTY_FORM = { author: '', rating: '5', comment: '' }

export default function ReviewSection({ productId }) {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [thanks, setThanks] = useState(false)
  const [editingId, setEditingId] = useState(null)

  // Se execută la afișare și ori de câte ori se schimbă productId.
  useEffect(() => {
    setLoading(true)
    setError('')
    getReviews(productId)
      .then(setReviews)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [productId])

  // Mesajul de mulțumire dispare după 3 secunde
  useEffect(() => {
    if (!thanks) return
    const timer = setTimeout(() => setThanks(false), 3000)
    return () => clearTimeout(timer)
  }, [thanks])

  const average = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : null

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function startEdit(review) {
    setEditingId(review.id)
    setForm({
      author: review.author,
      rating: String(review.rating),
      comment: review.comment ?? '',
    })
    setFieldErrors({})
    setError('')
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFieldErrors({})
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setFieldErrors({})
    const data = {
      author: form.author,
      rating: Number(form.rating),
      comment: form.comment,
      productId: Number(productId),
    }
    try {
      if (editingId) {
        const updated = await updateReview(editingId, data)
        setReviews((list) => list.map((r) => (r.id === updated.id ? updated : r)))
        setEditingId(null)
      } else {
        const created = await createReview(data)
        setReviews((list) => [created, ...list]) // recenzia nouă apare prima
        setThanks(true)
      }
      setForm(EMPTY_FORM)
    } catch (err) {
      setError(err.message)
      setFieldErrors(err.fields || {})
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Sigur ștergeți această recenzie?')) return
    try {
      await deleteReview(id)
      setReviews((list) => list.filter((r) => r.id !== id))
      if (editingId === id) cancelEdit()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="reviews">
      <h2>Recenzii ({reviews.length})</h2>
      {average !== null && (
        <p className="reviews-average">Nota medie: {average.toFixed(1)} din 5</p>
      )}
      {loading && <p>Se încarcă recenziile...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && reviews.length === 0 && <p>Nu există încă recenzii.</p>}

      <ul className="review-list">
        {reviews.map((r) => (
          <li key={r.id}>
            <strong>{r.author}</strong>{' '}
            <span className="stars" role="img"
              aria-label={`${r.rating} din 5 stele`}>
              {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
            </span>
            <small> · {r.createdAt}</small>
            {r.comment && <p>{r.comment}</p>}
            <div className="review-actions">
              <button type="button" onClick={() => startEdit(r)}>Editează</button>
              <button type="button" className="button-danger" onClick={() => handleDelete(r.id)}>Șterge</button>
            </div>
          </li>
        ))}
      </ul>

      <form className="review-form" onSubmit={handleSubmit} noValidate>
        <h3>{editingId ? 'Editați recenzia' : 'Adăugați o recenzie'}</h3>
        {thanks && <p className="form-success">Mulțumim pentru recenzie!</p>}
        <label>
          Numele vostru
          <input name="author" value={form.author} onChange={handleChange}
            required aria-invalid={Boolean(fieldErrors.author)} />
          {fieldErrors.author && <span className="error">{fieldErrors.author}</span>}
        </label>
        <label>
          Nota
          <select name="rating" value={form.rating} onChange={handleChange}
            aria-invalid={Boolean(fieldErrors.rating)}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          {fieldErrors.rating && <span className="error">{fieldErrors.rating}</span>}
        </label>
        <label>
          Comentariu (opțional)
          <textarea name="comment" value={form.comment} onChange={handleChange}
            rows={3} aria-invalid={Boolean(fieldErrors.comment)} />
          {fieldErrors.comment && <span className="error">{fieldErrors.comment}</span>}
        </label>
        <div className="review-actions">
          <button type="submit" disabled={saving}>
            {saving ? 'Se trimite...' : editingId ? 'Salvează modificările' : 'Trimite recenzia'}
          </button>
          {editingId && (
            <button type="button" className="button-secondary" onClick={cancelEdit}>Renunță</button>
          )}
        </div>
      </form>
    </section>
  )
}
