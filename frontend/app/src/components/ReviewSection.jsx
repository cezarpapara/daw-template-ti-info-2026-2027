// Componenta ReviewSection: afișează, adaugă și șterge recenziile unui produs.
import { useEffect, useState } from 'react';                      // useState = memorie; useEffect = cod rulat după afișare
import { getReviews, createReview, deleteReview } from '../api';  // funcțiile scrise în api.js

// Valorile de început ale formularului (nota începe de la "5").
const EMPTY_FORM = { author: '', rating: '5', comment: '' };

// { productId } = props: id-ul produsului vine de la pagina care folosește componenta.
export default function ReviewSection({ productId }) {
  // ── STAREA ──
  const [reviews, setReviews] = useState([]);    // lista recenziilor
  const [loading, setLoading] = useState(true);  // true cât timp se încarcă lista
  const [error, setError] = useState('');        // mesaj de eroare ('' = nicio eroare)
  const [form, setForm] = useState(EMPTY_FORM);  // ce a scris utilizatorul în formular
  const [saving, setSaving] = useState(false);   // true cât timp se trimite recenzia
  const [thanks, setThanks] = useState(false);   // (ex. 2) true cât timp se afișează "Mulțumim"

  // ── ÎNCĂRCAREA LISTEI ──
  // useEffect rulează la afișare și de fiecare dată când se schimbă productId (valoarea din [ ]).
  useEffect(() => {
    setLoading(true);                            // începem încărcarea
    setError('');                                // ștergem eroarea veche
    getReviews(productId)                        // cerem recenziile de la API (GET)
      .then(setReviews)                          // la succes, le punem în stare
      .catch((err) => setError(err.message))     // la eroare, păstrăm mesajul
      .finally(() => setLoading(false));         // în ambele cazuri, oprim "Se încarcă"
  }, [productId]);

  // ── NOTA MEDIE (ex. 1) ──
  // reduce parcurge lista și adună notele (pornește de la 0); împărțim la numărul de recenzii.
  // Dacă lista e goală, evităm împărțirea la zero și punem null. toFixed(1) = o zecimală.
  const average = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  // Se apelează la fiecare tastare în formular (la fel ca la formularul de contact).
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value }); // copiază formularul și schimbă doar câmpul tastat
  }

  // Se apelează la trimiterea formularului.
  async function handleSubmit(e) {
    e.preventDefault();                          // oprește reîncărcarea paginii
    setSaving(true);                             // dezactivăm butonul cât timp se trimite
    setError('');
    try {
      // POST către API; "await" așteaptă răspunsul serverului
      const created = await createReview({
        author: form.author,
        rating: Number(form.rating),             // din formular vine text ("5"); serverul cere număr
        comment: form.comment,
        productId: Number(productId),            // id-ul din adresă e text; îl facem număr
      });
      setReviews((list) => [created, ...list]);  // recenzia nouă prima, în fața celor vechi
      setForm(EMPTY_FORM);                       // golim formularul
      setThanks(true);                           // (ex. 2) arătăm mesajul de mulțumire
      setTimeout(() => setThanks(false), 3000);  // (ex. 2) după 3000 ms (3 secunde) îl ascundem
    } catch (err) {
      setError(err.message);                     // serverul a respins datele: arătăm mesajul
    } finally {
      setSaving(false);                          // reactivăm butonul
    }
  }

  // Se apelează la apăsarea butonului "Șterge".
  async function handleDelete(id) {
    // dacă utilizatorul apasă "Anulează", ieșim din funcție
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

      {/* (ex. 1) media apare doar dacă există recenzii (altfel average este null) */}
      {average && <p>Nota medie: {average} din 5</p>}
      {/* mesajele de stare: se încarcă / eroare / listă goală */}
      {loading && <p>Se încarcă recenziile...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && reviews.length === 0 && <p>Nu există încă recenzii.</p>}

      <ul className="review-list">
        {/* .map() creează câte un <li> pentru fiecare recenzie; key = id unic */}
        {reviews.map((r) => (
          <li key={r.id}>
            <strong>{r.author}</strong>{' '}
            {/* '★'.repeat(n) repetă steaua de n ori; restul până la 5 sunt stele goale */}
            <span className="stars" role="img" aria-label={`${r.rating} din 5 stele`}>
              {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
            </span>
            <small> · {r.createdAt}</small>
            {/* comentariul apare doar dacă există */}
            {r.comment && <p>{r.comment}</p>}
            <button type="button" onClick={() => handleDelete(r.id)}>Șterge</button>
          </li>
        ))}
      </ul>

      <form onSubmit={handleSubmit}>
        <h3>Adăugați o recenzie</h3>
        <label>
          Numele vostru
          <input name="author" value={form.author} onChange={handleChange} required />
        </label>
        <label>
          Nota
          <select name="rating" value={form.rating} onChange={handleChange}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label>
          Comentariu (opțional)
          <textarea name="comment" value={form.comment} onChange={handleChange} rows={3} />
        </label>
        {/* disabled={saving}: butonul e dezactivat cât timp se trimite recenzia */}
        <button type="submit" disabled={saving}>
          {saving ? 'Se trimite...' : 'Trimite recenzia'}
        </button>
        {/* (ex. 2) mesaj verde, vizibil 3 secunde după o trimitere reușită */}
        {thanks && <p className="form-success">Mulțumim pentru recenzie!</p>}
      </form>
    </section>
  );
}