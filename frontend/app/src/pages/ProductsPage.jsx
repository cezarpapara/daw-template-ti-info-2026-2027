import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api.js';

const emptyForm = { name: '', description: '', price: '', categoryId: '' };

// Pagina Produse: lista produselor, adaugare, stergere si cautare
function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const term = search.trim().toLowerCase();
  const visibleProducts = products.filter((product) =>
    (product.name || '').toLowerCase().includes(term)
  );

  function loadProducts() {
    api
      .getProducts()
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    loadProducts();
    api
      .getCategories()
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message));
  }, []);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await api.createProduct({
        name: form.name,
        description: form.description,
        price: form.price,
        categoryId: Number(form.categoryId),
      });
      setForm(emptyForm);
      setError(null);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteProduct(id);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <title>Produse — Magazinul nostru</title>
      <h1>Produse</h1>

      {error && <div className="status status-error">{error}</div>}

      <section className="card">
        <h2>Adauga un produs</h2>
        <form onSubmit={handleSubmit} className="form form-grid">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Nume"
            aria-label="Nume produs"
            required
          />
          <input
            name="price"
            value={form.price}
            onChange={handleChange}
            placeholder="Pret (ex: 49.99)"
            aria-label="Preț produs"
            type="number"
            step="0.01"
            min="0"
            required
          />
          <select
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
            aria-label="Categorie"
            required
          >
            <option value="">Alege categoria</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <input
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Descriere (optional)"
            aria-label="Descriere produs"
          />
          <button type="submit">Adauga</button>
        </form>
      </section>

      <section className="card">
        <h2>Lista produselor</h2>

        <div
          style={{
            display: 'flex',
            gap: '1rem',
            alignItems: 'center',
            marginBottom: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <input
            type="search"
            placeholder="Caută după nume..."
            aria-label="Caută produse"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{ flex: 1, minWidth: '200px', padding: '0.5rem' }}
          />
          {search && (
            <button type="button" onClick={() => setSearch('')}>
              Șterge căutarea
            </button>
          )}
          {products.length > 0 && (
            <span style={{ fontSize: '0.9rem', color: '#666' }}>
              {visibleProducts.length} din {products.length} produse
            </span>
          )}
        </div>

        {visibleProducts.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Nume</th>
                <th>Categorie</th>
                <th>Pret (lei)</th>
                <th>Acțiuni</th>
              </tr>
            </thead>
            <tbody>
              {visibleProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <Link to={`/produse/${product.id}`}>{product.name}</Link>
                  </td>
                  <td>{product.category?.name ?? ''}</td>
                  <td>{product.price}</td>
                  <td>
                    <button
                      type="button"
                      className="button-danger"
                      onClick={() => handleDelete(product.id)}
                    >
                      Sterge
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>
            {products.length === 0
              ? 'Nu exista produse.'
              : 'Niciun produs nu corespunde căutării.'}
          </p>
        )}
      </section>
    </>
  );
}

export default ProductsPage;