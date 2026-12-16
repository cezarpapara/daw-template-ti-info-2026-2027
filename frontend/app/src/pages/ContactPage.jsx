import { useState } from 'react';
import { api } from '../api.js';

const EMPTY = { name: '', email: '', message: '' };

function validate(values) {
  const errors = {};
  if (values.name.trim().length < 3) {
    errors.name = 'Numele trebuie să aibă cel puțin 3 caractere.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Introduceți o adresă validă, de exemplu ion@exemplu.ro.';
  }
  if (values.message.trim().length < 10) {
    errors.message = 'Mesajul trebuie să aibă cel puțin 10 caractere.';
  }
  return errors;
}

export default function ContactPage() {
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const errors = validate(values);
  const isValid = Object.keys(errors).length === 0;

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    setSent(false);
    setServerError('');
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  function handleBlur(event) {
    setTouched({ ...touched, [event.target.name]: true });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!isValid) return;

    setSending(true);
    setServerError('');
    setFieldErrors({});
    try {
      await api.sendContactMessage(values);
      setSent(true);
      setValues(EMPTY);
      setTouched({});
    } catch (err) {
      setServerError(err.message);
      setFieldErrors(err.fields || {});
    } finally {
      setSending(false);
    }
  }

  const nameError = fieldErrors.name || (touched.name ? errors.name : '');
  const emailError = fieldErrors.email || (touched.email ? errors.email : '');
  const messageError =
    fieldErrors.message || (touched.message ? errors.message : '');

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Contact</h1>
          <p className="subtitle">
            Ai o întrebare despre produse sau despre proiect? Trimite-ne un mesaj.
          </p>
        </div>
      </div>

      <div className="contact-layout">
        <aside className="card contact-info-card">
          <h2>Informații</h2>
          <p className="muted">
            Mesajele trimise prin formular sunt validate și salvate direct în
            baza de date prin API-ul Symfony.
          </p>

          <ul className="contact-info-list">
            <li>
              <span className="contact-info-label">Proiect</span>
              <span className="contact-info-value">
                Dezvoltarea Aplicațiilor Web (DAW)
              </span>
            </li>
            <li>
              <span className="contact-info-label">E-mail suport</span>
              <span className="contact-info-value">contact@daw-magazin.ro</span>
            </li>
            <li>
              <span className="contact-info-label">Program răspuns</span>
              <span className="contact-info-value">
                Luni – Vineri, 09:00 – 17:00
              </span>
            </li>
            <li>
              <span className="contact-info-label">Endpoint API</span>
              <span className="contact-info-value">POST /api/contact</span>
            </li>
          </ul>
        </aside>

        <section className="card">
          <h2>Trimite un mesaj</h2>

          {sent && (
            <div className="status status-ok">
              Mesajul a fost salvat și trimis. Mulțumim!
            </div>
          )}
          {serverError && (
            <div className="status status-error">{serverError}</div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="name">Nume complet</label>
              <input
                id="name"
                name="name"
                className={nameError ? 'input-error' : ''}
                placeholder="Ex: Ion Popescu"
                value={values.name}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {nameError && <p className="form-error">{nameError}</p>}
            </div>

            <div className="form-field">
              <label htmlFor="email">Adresă de e-mail</label>
              <input
                id="email"
                name="email"
                type="email"
                className={emailError ? 'input-error' : ''}
                placeholder="Ex: ion@exemplu.ro"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {emailError && <p className="form-error">{emailError}</p>}
            </div>

            <div className="form-field">
              <div className="field-label-row">
                <label htmlFor="message">Mesaj</label>
                <span className="char-count">
                  {values.message.trim().length} caractere (min. 10)
                </span>
              </div>
              <textarea
                id="message"
                name="message"
                rows="5"
                className={messageError ? 'input-error' : ''}
                placeholder="Scrie mesajul tău aici..."
                value={values.message}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {messageError && <p className="form-error">{messageError}</p>}
            </div>

            <button type="submit" disabled={!isValid || sending}>
              {sending ? 'Se trimite...' : 'Trimite mesajul'}
            </button>
          </form>
        </section>
      </div>
    </>
  );
}