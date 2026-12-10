import { useEffect, useState } from "react";
import { api } from "../api.js";

// Pagina de start: verifica daca backend-ul si baza de date raspund
function HomePage() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .getHealth()
      .then((data) => setHealth(data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Proiect PW · DAW TEST</span>
          <h1>Aplicație modernă pentru administrarea produselor</h1>
          <p>
            O experiență React elegantă, conectată la un backend Symfony și la o
            bază de date PostgreSQL.
          </p>
          <div className="hero-actions">
            <a className="button-primary" href="/produse">
              Vezi produsele
            </a>
            <a
              className="button-secondary"
              href={`${api.url}/api/doc`}
              target="_blank"
              rel="noreferrer"
            >
              Documentație API
            </a>
          </div>
        </div>
        <div className="hero-panel">
          <span className="hero-orbit">React</span>
          <div className="hero-stack">
            <strong>Full-stack</strong>
            <span>Symfony 8</span>
            <span>PostgreSQL</span>
          </div>
        </div>
      </section>

      <section className="health-card">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Monitorizare</span>
            <h2>Starea aplicației</h2>
          </div>
          {health && <span className="health-badge">Online</span>}
        </div>
        {!health && !error && (
          <div className="loading-line">Se verifică conexiunea...</div>
        )}
        {error && (
          <div className="status status-error">
            <strong>Backend-ul nu răspunde.</strong>
            <p>{error}</p>
            <p>
              Pornite backend-ul cu:{" "}
              <code>docker compose -f backend/compose.yaml up -d</code>
            </p>
          </div>
        )}
        {health && (
          <div className="health-grid">
            <div>
              <span>Mesaj</span>
              <strong>{health.message}</strong>
            </div>
            <div>
              <span>Baza de date</span>
              <strong>{health.database}</strong>
            </div>
            <div>
              <span>Ora serverului</span>
              <strong>{health.time}</strong>
            </div>
          </div>
        )}
      </section>
    </>
  );
}

export default HomePage;
