import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../api.js";
import { store } from "../store.js";

const emptyForm = { name: "", description: "", price: "", categoryId: "" };

// Pagina Produse: lista produselor, adaugare si stergere
function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name");
  const [page, setPage] = useState(1);
  const [favorites, setFavorites] = useState(store.getFavorites());
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const pageSize = 6;
  const term = search.trim().toLowerCase();
  const visibleProducts = products
    .filter((product) => product.name.toLowerCase().includes(term))
    .sort((a, b) => {
      if (sort === "priceAsc") return Number(a.price) - Number(b.price);
      if (sort === "priceDesc") return Number(b.price) - Number(a.price);
      if (sort === "favorite") return Number(favorites.includes(b.id)) - Number(favorites.includes(a.id));
      return a.name.localeCompare(b.name, "ro");
    });
  const pageCount = Math.max(1, Math.ceil(visibleProducts.length / pageSize));
  const pagedProducts = visibleProducts.slice((page - 1) * pageSize, page * pageSize);

  function loadProducts() {
    api
      .getProducts()
      .then((data) => setProducts(data))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    loadProducts();
    // categoriile sunt necesare pentru lista de selectie din formular
    api
      .getCategories()
      .then((data) => setCategories(data))
      .catch((err) => setError(err.message));
  }, []);

  // Actualizeaza campul modificat din formular
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  // POST /api/products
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

  // DELETE /api/products/{id}
  async function handleDelete(id) {
    try {
      await api.deleteProduct(id);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  function beginEdit(product) {
    setEditing(product.id);
    setEditForm({
      name: product.name,
      description: product.description || "",
      price: product.price,
      categoryId: String(product.category.id),
    });
  }

  async function saveEdit(event) {
    event.preventDefault();
    try {
      await api.updateProduct(editing, {
        ...editForm,
        categoryId: Number(editForm.categoryId),
      });
      setEditing(null);
      setError(null);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  function exportCsv() {
    const rows = [
      ["Nume", "Categorie", "Pret", "Descriere"],
      ...visibleProducts.map((product) => [
        product.name,
        product.category.name,
        product.price,
        product.description || "",
      ]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "produse.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function toggleFavorite(id) {
    setFavorites(store.toggleFavorite(id));
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">Catalog</span>
          <h1>Produse</h1>
          <p className="subtitle">Gestionați produsele și inventarul aplicației.</p>
        </div>
        <label className="search-box">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Caută un produs..."
            aria-label="Caută produse"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>
      <div className="catalog-toolbar">
        <label>
          Sortează
          <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>
            <option value="name">Nume A–Z</option>
            <option value="priceAsc">Preț crescător</option>
            <option value="priceDesc">Preț descrescător</option>
            <option value="favorite">Favorite primele</option>
          </select>
        </label>
        <button type="button" className="export-button" onClick={exportCsv}>Exportă CSV</button>
      </div>
      {error && <div className="status status-error">{error}</div>}
      <section className="card form-card">
        <h2>Adauga un produs</h2>
        <form onSubmit={handleSubmit} className="form form-grid">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Nume"
            required
          />
          <input
            name="price"
            value={form.price}
            onChange={handleChange}
            placeholder="Pret (ex: 49.99)"
            type="number"
            step="0.01"
            min="0"
            required
          />
          <select
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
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
          />
          <button type="submit">Adauga</button>
        </form>
      </section>
      <section className="card">
        <h2>Lista produselor</h2>
        {visibleProducts.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Nume</th><th>Categorie</th><th>Pret</th><th aria-label="Acțiuni"></th></tr>
              </thead>
              <tbody>
                {pagedProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <button
                        type="button"
                        className={`favorite-button ${favorites.includes(product.id) ? "is-favorite" : ""}`}
                        aria-label={favorites.includes(product.id) ? "Elimină din favorite" : "Adaugă la favorite"}
                        onClick={() => toggleFavorite(product.id)}
                      >
                        {favorites.includes(product.id) ? "★" : "☆"}
                      </button>
                      <Link className="table-link" to={`/produse/${product.id}`}>{product.name}</Link>
                    </td>
                    <td><span className="tag">{product.category.name}</span></td>
                    <td><strong>{product.price} lei</strong></td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="button-secondary-small" onClick={() => beginEdit(product)}>Editează</button>
                        <button type="button" className="cart-button" onClick={() => store.setCartItem(product.id, (store.getCart()[product.id] || 0) + 1)}>Coș</button>
                        <button type="button" className="button-danger" onClick={() => handleDelete(product.id)}>Șterge</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">{products.length === 0 ? "Nu există produse." : "Niciun produs nu corespunde căutării."}</p>
        )}
        {pageCount > 1 && (
          <div className="pagination">
            <button type="button" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>Înapoi</button>
            <span>Pagina {page} din {pageCount}</span>
            <button type="button" disabled={page === pageCount} onClick={() => setPage((current) => current + 1)}>Înainte</button>
          </div>
        )}
      </section>
      {editing && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setEditing(null)}>
          <section className="edit-modal" role="dialog" aria-modal="true" aria-label="Editare produs">
            <h2>Editează produsul</h2>
            <form onSubmit={saveEdit} className="form form-grid">
              <input name="name" value={editForm.name} onChange={(event) => setEditForm({ ...editForm, name: event.target.value })} placeholder="Nume" required />
              <input name="price" type="number" step="0.01" min="0" value={editForm.price} onChange={(event) => setEditForm({ ...editForm, price: event.target.value })} required />
              <select name="categoryId" value={editForm.categoryId} onChange={(event) => setEditForm({ ...editForm, categoryId: event.target.value })} required>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
              <input name="description" value={editForm.description} onChange={(event) => setEditForm({ ...editForm, description: event.target.value })} placeholder="Descriere" />
              <div className="modal-actions">
                <button type="button" className="button-secondary-small" onClick={() => setEditing(null)}>Anulează</button>
                <button type="submit">Salvează</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}

export default ProductsPage;
