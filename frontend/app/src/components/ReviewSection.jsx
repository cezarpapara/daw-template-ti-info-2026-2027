// Componenta ReviewSection: afișează, adaugă și șterge recenziile unui produs.
import { useEffect, useState } from 'react';                     // useState = memorie; useEffect = cod rulat după afișare
import { getReviews, createReview, deleteReview } from '../api'; // funcțiile din api.js

const EMPTY_FORM = { author: '', rating: '5', comment: '' };    // valorile de început ale formularului

export default function ReviewSection({ productId }) {
  // ── STAREA ──
  const [reviews, setReviews] = useState([]);    // lista recenziilor
  const [loading, setLoading] = useState(true);  // true cât timp se încarcă lista
  const [error, setError] = useState('');        // eroarea generală ('' = nicio eroare)
  const [form, setForm] = useState(EMPTY_FORM);  // ce a scris utilizatorul
  const [saving, setSaving] = useState(false);   // true cât timp se trimite recenzia
  const [thanks, setThanks] = useState(false);   // true cât timp se vede "Mulțumim"
  const [fieldErrors, setFieldErrors] = useState({}); // NOU: erorile pe câmpuri, ex. { author: '...' }

  // ── ÎNCĂRCAREA LISTEI (la afișare și când se schimbă productId) ──
  useEffect(() => {
    setLoading(true);
    setError('');
    getReviews(productId)                        // GET către API
      .then(setReviews)                          // la succes, punem lista în stare
      .catch((err) => setError(err.message))     // la eroare, păstrăm mesajul
      .finally(() => setLoading(false));
  }, [productId]);

  // Nota medie: reduce adună notele; dacă lista e goală, null (evităm împărțirea la zero)
  const average = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  // La fiecare tastare: copiază formularul și schimbă doar câmpul tastat
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // La trimiterea formularului
  async function handleSubmit(e) {
    e.preventDefault();                          // oprește reîncărcarea paginii
    setSaving(true);
    setError('');
    setFieldErrors({});                          // NOU: ștergem erorile vechi ale câmpurilor
    try {
      const created = await createReview({       // POST către API
        author: form.author,
        rating: Number(form.rating),             // din formular vine text; serverul cere număr
        comment: form.comment,
        productId: Number(productId),
      });
      setReviews((list) => [created, ...list]);  // recenzia nouă prima
      setForm(EMPTY_FORM);
      setThanks(true);                           // mesajul de mulțumire
      setTimeout(() => setThanks(false), 3000);  // dispare după 3 secunde
    } catch (err) {
      setError(err.message);                     // mesajul general
      setFieldErrors(err.fields || {});          // NOU: erorile pe câmpuri trimise de server (sau obiect gol)
    } finally {
      setSaving(false);
    }
  }

  // La apăsarea butonului "Șterge"
  async function handleDelete(id) {
    if (!window.confirm('Sigur ștergeți această recenzie?')) return;
    try {
      await deleteReview(id);                    // DELETE către API
      setReviews((list) => list.filter((r) => r.id !== id)); // păstrăm doar recenziile cu alt id
    } catch (err) {
      setError(err.message);
    }
  }

  // ── CE SE AFIȘEAZĂ (JSX) ──
  return (
    <section className="reviews">
      <h2>Recenzii ({reviews.length})</h2>
      {average && <p>Nota medie: {average} din 5</p>}
      {loading && <p>Se încarcă recenziile...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && reviews.length === 0 && <p>Nu există încă recenzii.</p>}

      <ul className="review-list">
        {reviews.map((r) => (
          <li key={r.id}>
            <strong>{r.author}</strong>{' '}
            <span className="stars" role="img" aria-label={`${r.rating} din 5 stele`}>
              {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
            </span>
            <small> · {r.createdAt}</small>
            {/* React afișează comentariul ca TEXT (nu cod), deci un <script> sau <img onerror> nu rulează: protecție XSS */}
            {r.comment && <p>{r.comment}</p>}
            <button type="button" onClick={() => handleDelete(r.id)}>Șterge</button>
          </li>
        ))}
      </ul>

      {/* NOU: noValidate = browserul nu mai blochează trimiterea, ca să se vadă regulile serverului */}
      <form onSubmit={handleSubmit} noValidate>
        <h3>Adăugați o recenzie</h3>
        <label>
          Numele vostru
          {/* NOU: aria-invalid devine "true" când există eroare (CSS-ul îi pune chenar roșu) */}
          <input name="author" value={form.author} onChange={handleChange}
                 aria-invalid={Boolean(fieldErrors.author)} required />
          {/* NOU: eroarea câmpului, afișată doar dacă există */}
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
          <textarea name="comment" value={form.comment} onChange={handleChange} rows={3}
                    aria-invalid={Boolean(fieldErrors.comment)} />
          {fieldErrors.comment && <span className="error">{fieldErrors.comment}</span>}
        </label>
        <button type="submit" disabled={saving}>
          {saving ? 'Se trimite...' : 'Trimite recenzia'}
        </button>
        {thanks && <p className="form-success">Mulțumim pentru recenzie!</p>}
      </form>
    </section>
  );
}