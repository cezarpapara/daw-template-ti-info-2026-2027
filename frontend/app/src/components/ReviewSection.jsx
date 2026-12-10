import { useEffect, useState } from 'react'
import { api } from '../api.js'

const EMPTY_FORM = {
  author: '',
  rating: '5',
  comment: '',
}

export default function ReviewSection({ productId }) {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})

  // Incarcam recenziile produsului
  useEffect(() => {
    setLoading(true)
    setError('')

    api.getReviews(productId)
      .then((data) => setReviews(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [productId])

  // Actualizam formularul
  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  // Adaugam o recenzie
  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setFieldErrors({})

    try {
      const created = await api.createReview({
        author: form.author,
        rating: Number(form.rating),
        comment: form.comment,
        productId: Number(productId),
      })

      setReviews((list) => [created, ...list])
      setForm(EMPTY_FORM)
    } catch (err) {
      setError(err.message)
      setFieldErrors(err.fieldErrors || {})
    } finally {
      setSaving(false)
    }
  }

  // Stergem o recenzie
  async function handleDelete(id) {
    if (!window.confirm('Sigur ștergeți această recenzie?')) {
      return
    }

    try {
      await api.deleteReview(id)

      setReviews((list) =>
        list.filter((review) => review.id !== id)
      )
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="reviews">
      <h2>Recenzii ({reviews.length})</h2>

      {loading && <p>Se încarcă recenziile...</p>}

      {error && <p className="error">{error}</p>}

      {!loading && reviews.length === 0 && (
        <p>Nu există încă recenzii.</p>
      )}

      <ul className="review-list">
        {reviews.map((review) => (
          <li key={review.id}>
            <strong>{review.author}</strong>{' '}

            <span
              className="stars"
              role="img"
              aria-label={`${review.rating} din 5 stele`}
            >
              {'★'.repeat(review.rating)}
              {'☆'.repeat(5 - review.rating)}
            </span>

            <small> · {review.createdAt}</small>

            {review.comment && <p>{review.comment}</p>}

            <button
              type="button"
              onClick={() => handleDelete(review.id)}
            >
              Șterge
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={handleSubmit} noValidate>
        <h3>Adăugați o recenzie</h3>

        <label>
          Numele vostru
          <input
            name="author"
            value={form.author}
            onChange={handleChange}
            required
          />
          {fieldErrors.author && (<span className="error">{fieldErrors.author}</span>
          )}
        </label>

        <label>
          Nota
          <select
            name="rating"
            value={form.rating}
            onChange={handleChange}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          {fieldErrors.rating && (<span className="error">{fieldErrors.rating}</span>
          )}
        </label>

        <label>
          Comentariu (opțional)
          <textarea
            name="comment"
            value={form.comment}
            onChange={handleChange}
            rows={3}
          />
          {fieldErrors.comment && (<span className="error">{fieldErrors.comment}</span>
          )}
        </label>

        <button type="submit" disabled={saving}>
          {saving ? 'Se trimite...' : 'Trimite recenzia'}
        </button>
      </form>
    </section>
  )
}
