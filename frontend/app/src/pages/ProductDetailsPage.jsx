import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api.js'
import ReviewSection from '../components/ReviewSection';
import { store } from '../store.js';

// Pagina de detalii pentru un produs: /produse/:id
function ProductDetailsPage() {
  const { id } = useParams() // id-ul din adresa (URL)
  const [product, setProduct] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.getProduct(id)
      .then((data) => setProduct(data))
      .catch((err) => setError(err.message))
  }, [id])

  return (
    <>
      <Link className="back-link" to="/produse">&larr; Înapoi la produse</Link>

      {error && <div className="status status-error">{error}</div>}
      {!product && !error && <p>Se incarca...</p>}

      {product && (
        <>
          <section className="product-detail">
            <div>
              <span className="eyebrow">{product.category.name}</span>
              <h1>{product.name}</h1>
              <p className="product-description">{product.description || 'Acest produs nu are încă o descriere.'}</p>
              <p className="muted">Date primite de la <code>GET /api/products/{product.id}</code></p>
            </div>
            <div className="product-price">
              <span>Preț</span>
              <strong>{product.price} lei</strong>
              <div className="detail-actions">
                <button type="button" onClick={() => store.setCartItem(product.id, (store.getCart()[product.id] || 0) + 1)}>Adaugă în coș</button>
                <button type="button" className="favorite-detail" onClick={() => store.toggleFavorite(product.id)}>☆ Favorite</button>
              </div>
            </div>
          </section>
          <ReviewSection productId={product.id} />
        </>
      )}
    </>
  )
}

export default ProductDetailsPage
