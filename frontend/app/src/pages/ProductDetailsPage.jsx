import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api.js'
import ReviewSection from '../components/ReviewSection'

// Pagina de detalii pentru un produs: /produse/:id
function ProductDetailsPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState(null)

  const loadProduct = useCallback(() => {
    api.getProduct(id)
      .then((data) => {
        setProduct(data)
        setError(null)
      })
      .catch((err) => setError(err.message))
  }, [id])

  useEffect(() => {
    loadProduct()
  }, [loadProduct])

  return (
    <>
      <p><Link to="/produse">&larr; Înapoi la produse</Link></p>

      {error && <div className="status status-error">{error}</div>}
      {!product && !error && <p>Se încarcă...</p>}

      {product && (
        <section className="card">
          <h1>{product.name}</h1>

          <p className="rating-badge">
            {product.averageRating !== null ? (
              <>
                <span className="stars">
                  {'★'.repeat(Math.round(product.averageRating))}
                  {'☆'.repeat(5 - Math.round(product.averageRating))}
                </span>{' '}
                <strong>{product.averageRating.toFixed(1)} / 5</strong>{' '}
                <span className="muted">
                  ({product.reviewCount}{' '}
                  {product.reviewCount === 1 ? 'recenzie' : 'recenzii'})
                </span>
              </>
            ) : (
              <span className="muted">Acest produs nu are încă recenzii.</span>
            )}
          </p>

          <p><strong>Categorie:</strong> {product.category.name}</p>
          <p><strong>Preț:</strong> {product.price} lei</p>
          <p><strong>Descriere:</strong> {product.description || '-'}</p>

          <ReviewSection productId={id} onReviewsChanged={loadProduct} />
        </section>
      )}
    </>
  )
}

export default ProductDetailsPage