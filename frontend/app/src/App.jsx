import { NavLink, Route, Routes } from "react-router";
import { useEffect, useState } from "react";
import HomePage from "./pages/HomePage.jsx";
import CategoriesPage from "./pages/CategoriesPage.jsx";
import ProductsPage from "./pages/ProductsPage.jsx";
import ProductDetailsPage from "./pages/ProductDetailsPage.jsx";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import { store } from "./store.js";
import "./App.css";

// Structura comuna a tuturor paginilor: meniul de sus + pagina curenta
function App() {
  const [theme, setTheme] = useState(localStorage.getItem("daw-theme") || "light");
  const [cartCount, setCartCount] = useState(Object.keys(store.getCart()).length);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("daw-theme", theme);
  }, [theme]);

  useEffect(() => {
    const syncCart = () => setCartCount(Object.keys(store.getCart()).length);
    window.addEventListener("daw-store-change", syncCart);
    return () => window.removeEventListener("daw-store-change", syncCart);
  }, []);

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <NavLink className="logo" to="/" end>
            <span className="logo-mark">P</span>
            <span>PW<span className="logo-accent">/DAW</span></span>
          </NavLink>
          <nav aria-label="Navigare principală">
            <NavLink to="/" end>Acasă</NavLink>
            <NavLink to="/categorii">Categorii</NavLink>
            <NavLink to="/produse">Produse</NavLink>
            <NavLink to="/despre">Despre</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            <NavLink className="cart-link" to="/cos">Coș <span>{cartCount}</span></NavLink>
          </nav>
          <button
            type="button"
            className="theme-toggle"
            aria-label="Schimbă tema"
            title="Schimbă tema"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            {theme === "light" ? "☾" : "☀"}
          </button>
        </div>
      </header>

      <main className="container">
        {/* Fiecare adresa (URL) afiseaza o alta pagina */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/categorii" element={<CategoriesPage />} />
          <Route path="/produse" element={<ProductsPage />} />
          <Route path="/produse/:id" element={<ProductDetailsPage />} />
          <Route path="/despre" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/cos" element={<CartPage />} />
          <Route path="*" element={<div className="card"><h1>Pagina nu există</h1><p>Adresa accesată nu a fost găsită.</p></div>} />
        </Routes>
      </main>
    </>
  );
}

export default App;
