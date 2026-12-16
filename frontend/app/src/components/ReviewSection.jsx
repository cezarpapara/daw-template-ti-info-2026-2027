import { useEffect, useState } from 'react';
import { getReviews, createReview, deleteReview } from '../api';

const EMPTY_FORM = { author: '', rating: '5', comment: '' };

export default function ReviewSection({ productId, onReviewsChanged }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    setLoading(true);
    setError('');
    getReviews(productId)
      .then(setReviews)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [productId]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFieldErrors({});
    try {
      const created = await createReview({
        author: form.author,
        rating: Number(form.rating),
        comment: form.comment,
        productId: Number(productId),
      });
      setReviews((list) => [created, ...list]);
      setForm(EMPTY_FORM);
      onReviewsChanged?.();
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.fields || {});
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Sigur ștergeți această recenzie?')) return;
    try {
      await deleteReview(id);
      setReviews((list) => list.filter((r) => r.id !== id));
      onReviewsChanged?.();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="reviews">
      <h2>Recenzii ({reviews.length})</h2>
      {loading && <p className="muted">Se încarcă recenziile...</p>}
      {error && <div className="status status-error">{error}</div>}
      {!loading && reviews.length === 0 && (
        <p className="muted">Nu există încă recenzii.</p>
      )}

      {reviews.length > 0 && (
        <ul className="review-list">
          {reviews.map((r) => (
            <li key={r.id} className="review-item">
              <div className="review-header">
                <div>
                  <strong>{r.author}</strong>{' '}
                  <span
                    className="stars"
                    role="img"
                    aria-label={`${r.rating} din 5 stele`}
                  >
                    {'★'.repeat(r.rating)}
                    {'☆'.repeat(5 - r.rating)}
                  </span>
                  <small className="muted"> · {r.createdAt}</small>
                </div>
                <button
                  type="button"
                  className="button-danger"
                  onClick={() => handleDelete(r.id)}
                >
                  Șterge
                </button>
              </div>
              {r.comment && <p className="review-comment">{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="review-form" noValidate>
        <h3>Adăugați o recenzie</h3>

        <div className="form-field">
          <label htmlFor="review-author">Numele vostru</label>
          <input
            id="review-author"
            name="author"
            value={form.author}
            onChange={handleChange}
            placeholder="Ex: Ana Popescu"
            required
          />
          {fieldErrors.author && (
            <p className="form-error">{fieldErrors.author}</p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="review-rating">Nota</label>
          <select
            id="review-rating"
            name="rating"
            value={form.rating}
            onChange={handleChange}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'stea' : 'stele'}
              </option>
            ))}
          </select>
          {fieldErrors.rating && (
            <p className="form-error">{fieldErrors.rating}</p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="review-comment">Comentariu (opțional)</label>
          <textarea
            id="review-comment"
            name="comment"
            value={form.comment}
            onChange={handleChange}
            placeholder="Scrieți câteva cuvinte despre produs..."
            rows={4}
          />
          {fieldErrors.comment && (
            <p className="form-error">{fieldErrors.comment}</p>
          )}
        </div>

        <button type="submit" disabled={saving}>
          {saving ? 'Se trimite...' : 'Trimite recenzia'}
        </button>
      </form>
    </section>
  );
}