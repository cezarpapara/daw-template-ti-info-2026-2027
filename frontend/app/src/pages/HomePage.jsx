import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'

// Pagina de start: dashboard cu statistici live din PostgreSQL + starea backend-ului
function HomePage() {
  const [health, setHealth] = useState(null)
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([api.getHealth(), api.getStats()])
      .then(([healthData, statsData]) => {
        setHealth(healthData)
        setStats(statsData)
      })
      .catch((err) => setError(err.message))
  }, [])

  return (
    <>
      <h1>Dashboard magazin</h1>
      <p className="subtitle">Statistici live calculate în PostgreSQL prin API-ul Symfony</p>

      {error && (
        <div className="status status-error">
          <strong>Backend-ul nu răspunde.</strong>
          <p>{error}</p>
          <p>
            Porniți backend-ul: din folderul principal al proiectului rulați{' '}
            <code>docker compose -f backend/compose.yaml up -d</code>.
          </p>
        </div>
      )}

      {!stats && !error && <p className="muted">Se încarcă statisticile...</p>}

      {stats && (
        <>
          <section className="stats-grid">
            <Link to="/produse" className="stat-card">
              <span className="stat-label">Total produse</span>
              <strong className="stat-value">{stats.totalProducts}</strong>
            </Link>

            <Link to="/categorii" className="stat-card">
              <span className="stat-label">Categorii</span>
              <strong className="stat-value">{stats.totalCategories}</strong>
            </Link>

            <div className="stat-card">
              <span className="stat-label">Total recenzii</span>
              <strong className="stat-value">{stats.totalReviews}</strong>
            </div>

            <div className="stat-card">
              <span className="stat-label">Rating mediu global</span>
              <strong className="stat-value">
                {stats.averageRating !== null ? (
                  <>
                    <span className="stars">★</span> {stats.averageRating.toFixed(1)}
                  </>
                ) : (
                  '—'
                )}
              </strong>
            </div>
          </section>

          <div className="dashboard-grid">
            <section className="card">
              <h2>Cel mai bine cotat produs</h2>
              {stats.topProduct ? (
                <div>
                  <h3 className="top-product-title">
                    <Link to={`/produse/${stats.topProduct.id}`}>
                      {stats.topProduct.name}
                    </Link>
                  </h3>
                  <p className="muted">
                    {stats.topProduct.categoryName} · {stats.topProduct.price} lei
                  </p>
                  <p className="rating-badge">
                    <span className="stars">★</span>{' '}
                    <strong>{stats.topProduct.averageRating.toFixed(1)} / 5</strong>{' '}
                    <span className="muted">
                      ({stats.topProduct.reviewCount}{' '}
                      {stats.topProduct.reviewCount === 1 ? 'recenzie' : 'recenzii'})
                    </span>
                  </p>
                </div>
              ) : (
                <p className="muted">
                  Nu există încă recenzii. Adaugă prima recenzie la un produs pentru a vedea topul.
                </p>
              )}
            </section>

            <section className="card">
              <h2>Ultimele recenzii</h2>
              {stats.latestReviews.length > 0 ? (
                <ul className="latest-reviews">
                  {stats.latestReviews.map((review) => (
                    <li key={review.id} className="latest-review-item">
                      <div className="latest-review-top">
                        <Link to={`/produse/${review.productId}`}>
                          <strong>{review.productName}</strong>
                        </Link>
                        <span className="stars">
                          {'★'.repeat(review.rating)}
                          {'☆'.repeat(5 - review.rating)}
                        </span>
                      </div>
                      <small className="muted">
                        {review.author} · {review.createdAt}
                      </small>
                      {review.comment && (
                        <p className="latest-review-comment">{review.comment}</p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">Nu există încă recenzii.</p>
              )}
            </section>
          </div>
        </>
      )}

      {health && (
        <section className="card">
          <h2>Starea sistemului</h2>
          <div className="status status-ok">
            <p>
              <strong>API:</strong> {health.message} · <strong>Baza de date:</strong>{' '}
              {health.database} · <strong>Ora serverului:</strong> {health.time}
            </p>
          </div>
          <p className="muted">
            Documentație API (Swagger):{' '}
            <a href={`${api.url}/api/doc`} target="_blank" rel="noreferrer">
              {api.url}/api/doc
            </a>
          </p>
        </section>
      )}
    </>
  )
}

export default HomePage