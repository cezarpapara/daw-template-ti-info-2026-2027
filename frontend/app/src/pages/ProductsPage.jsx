// ═════ 1. IMPORTURI ═════
// "import" aduce în fișier lucruri scrise în alte fișiere (ca #include în C++).
import { useEffect, useState } from 'react' // useState = memoria componentei; useEffect = cod care rulează după afișarea paginii
import { Link } from 'react-router'          // Link = legătură între pagini, fără reîncărcarea paginii
import { api } from '../api.js'              // api = funcțiile care vorbesc cu backend-ul (fișierul api.js)

// Valorile de început ale formularului: toate câmpurile goale.
const emptyForm = { name: '', description: '', price: '', categoryId: '' }

// ═════ 2. COMPONENTA (pagina) ═════
// O componentă React este o funcție care întoarce ce trebuie afișat. Numele începe cu literă mare.
function ProductsPage() {
  // ── STAREA ──
  // useState(valoareInițială) întoarce o pereche: [valoarea curentă, funcția care o schimbă].
  const [products, setProducts] = useState([])     // lista produselor primite de la server (la început goală)
  const [categories, setCategories] = useState([]) // lista categoriilor (pentru lista de selecție din formular)
  const [form, setForm] = useState(emptyForm)      // ce a scris utilizatorul în formularul de adăugare
  const [error, setError] = useState(null)         // mesajul de eroare; null = nicio eroare

  // NOU: textul tastat în câmpul de căutare
  const [search, setSearch] = useState('')
  // NOU: pregătim textul pentru comparare: trim() taie spațiile de la capete, toLowerCase() face totul litere mici
  const term = search.trim().toLowerCase()
  // NOU: filter() păstrează doar produsele pentru care condiția e adevărată,
  // adică cele al căror nume (cu litere mici) conține textul căutat.
  // Dacă nu s-a tastat nimic, term este '' și toate produsele trec filtrul.
  const visibleProducts = products.filter((product) =>
    product.name.toLowerCase().includes(term)
  )

  // ── ÎNCĂRCAREA PRODUSELOR ──
  function loadProducts() {
    api.getProducts()                              // cere lista de la server (GET /api/products)
      .then((data) => setProducts(data))           // când sosește răspunsul, îl punem în stare; React redesenează pagina
      .catch((err) => setError(err.message))       // dacă apare o eroare, îi păstrăm mesajul
  }

  // useEffect rulează codul din el DUPĂ ce pagina a fost afișată.
  // [] la final = "doar o dată, la prima afișare". Fără [], ar rula după fiecare redesenare și ar cere mereu date.
  useEffect(() => {
    loadProducts()                                 // aduce produsele
    api.getCategories()                            // aduce și categoriile, pentru lista de selecție
      .then((data) => setCategories(data))
      .catch((err) => setError(err.message))
  }, [])

  // ── FORMULARUL ──
  // Se apelează la fiecare tastare într-un câmp. event.target = câmpul în care s-a tastat.
  function handleChange(event) {
    // ...form = copiază toate câmpurile existente;
    // [event.target.name]: event.target.value = înlocuiește doar câmpul tastat
    // (parantezele [ ] înseamnă "folosește valoarea lui name ca nume de câmp").
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  // Se apelează la apăsarea butonului "Adauga". "async" permite folosirea lui "await" în funcție.
  async function handleSubmit(event) {
    event.preventDefault()                         // oprește reîncărcarea paginii, comportamentul implicit al formularelor
    try {                                          // încearcă...
      await api.createProduct({                    // "await" = așteaptă răspunsul serverului (POST /api/products)
        name: form.name,
        description: form.description,
        price: form.price,
        categoryId: Number(form.categoryId),       // Number(...) transformă textul din listă în număr
      })
      setForm(emptyForm)                           // golește formularul
      setError(null)                               // șterge eventuala eroare veche
      loadProducts()                               // reîncarcă lista, ca să apară noul produs
    } catch (err) {                                // ...iar dacă ceva a mers prost:
      setError(err.message)                        // afișăm mesajul de eroare
    }
  }

  // Se apelează la apăsarea butonului "Sterge". Primește id-ul produsului.
  async function handleDelete(id) {
    try {
      await api.deleteProduct(id)                  // cere ștergerea (DELETE /api/products/{id})
      loadProducts()                               // reîncarcă lista
    } catch (err) {
      setError(err.message)
    }
  }

  // ═════ 3. CE SE AFIȘEAZĂ (JSX) ═════
  // <> ... </> = un "înveliș" invizibil, pentru că o componentă poate întoarce un singur element.
  return (
    <>
      <h1>Produse</h1>

      {/* Cod && element = afișează elementul doar dacă "cod" este adevărat. Aici: doar când există o eroare. */}
      {error && <div className="status status-error">{error}</div>}

      <section className="card">
        <h2>Adauga un produs</h2>
        {/* onSubmit = ce funcție se apelează la trimiterea formularului */}
        <form onSubmit={handleSubmit} className="form form-grid">
          {/* value = ce se vede în câmp, luat din stare; onChange = ce se apelează la tastare */}
          <input name="name" value={form.name} onChange={handleChange} placeholder="Nume" required />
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
          <select name="categoryId" value={form.categoryId} onChange={handleChange} required>
            <option value="">Alege categoria</option>
            {/* .map() transformă fiecare categorie din listă într-o opțiune; key = identificator unic pentru React */}
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
          <input name="description" value={form.description} onChange={handleChange} placeholder="Descriere (optional)" />
          <button type="submit">Adauga</button>
        </form>
      </section>

      <section className="card">
        <h2>Lista produselor</h2>

        {/* NOU: câmpul de căutare. La fiecare literă, onChange pune textul în starea "search",
            iar React redesenează lista deja filtrată. */}
        <input
          type="search"
          placeholder="Caută după nume…"
          aria-label="Caută produse"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <table>
          <thead>
            <tr>
              <th>Nume</th>
              <th>Categorie</th>
              <th>Pret (lei)</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {/* NOU: înainte era products.map(...); acum parcurgem doar lista filtrată */}
            {visibleProducts.map((product) => (
              <tr key={product.id}>
                {/* Link către pagina de detalii a produsului; `...${...}` introduce o valoare în text */}
                <td><Link to={`/produse/${product.id}`}>{product.name}</Link></td>
                <td>{product.category.name}</td>
                <td>{product.price}</td>
                <td>
                  {/* () => handleDelete(product.id) = "la click, apelează handleDelete cu id-ul acestui produs" */}
                  <button className="button-danger" onClick={() => handleDelete(product.id)}>Sterge</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Nu există niciun produs în baza de date */}
        {products.length === 0 && <p>Nu exista produse.</p>}
        {/* NOU: există produse, dar niciunul nu corespunde textului căutat */}
        {products.length > 0 && visibleProducts.length === 0 && (
          <p>Niciun produs nu corespunde căutării.</p>
        )}
      </section>
    </>
  )
}

// Facem componenta disponibilă pentru alte fișiere (App.jsx o importă).
export default ProductsPage