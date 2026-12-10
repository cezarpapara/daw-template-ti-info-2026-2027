import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../api.js";
import { store } from "../store.js";

export default function CartPage() {
  const [cart, setCart] = useState(store.getCart());
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getProducts().then(setProducts).catch((err) => setError(err.message));
  }, []);

  const items = products.filter((product) => cart[product.id]);
  const total = items.reduce((sum, product) => sum + Number(product.price) * cart[product.id], 0);

  function changeQuantity(id, quantity) {
    store.setCartItem(id, quantity);
    setCart(store.getCart());
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <span className="eyebrow">Comandă</span>
          <h1>Coșul meu</h1>
          <p className="subtitle">Produsele selectate pentru achiziție.</p>
        </div>
      </div>
      {error && <div className="status status-error">{error}</div>}
      {items.length === 0 ? (
        <div className="card empty-cart">
          <span>🛒</span>
          <h2>Coșul este gol</h2>
          <p>Adaugă produse din catalog pentru a continua.</p>
          <Link className="button-primary" to="/produse">Vezi produsele</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="card cart-items">
            {items.map((product) => (
              <article className="cart-item" key={product.id}>
                <div>
                  <Link className="table-link" to={`/produse/${product.id}`}>{product.name}</Link>
                  <span>{product.category.name}</span>
                </div>
                <div className="quantity-control">
                  <button type="button" onClick={() => changeQuantity(product.id, cart[product.id] - 1)}>−</button>
                  <strong>{cart[product.id]}</strong>
                  <button type="button" onClick={() => changeQuantity(product.id, cart[product.id] + 1)}>+</button>
                </div>
                <strong>{(Number(product.price) * cart[product.id]).toFixed(2)} lei</strong>
              </article>
            ))}
          </div>
          <aside className="card cart-summary">
            <h2>Sumar</h2>
            <div><span>Produse</span><strong>{items.length}</strong></div>
            <div className="cart-total"><span>Total</span><strong>{total.toFixed(2)} lei</strong></div>
          </aside>
        </div>
      )}
    </section>
  );
}
