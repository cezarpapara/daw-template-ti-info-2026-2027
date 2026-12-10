const FAVORITES_KEY = "daw-favorites";
const CART_KEY = "daw-cart";

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("daw-store-change"));
}

export const store = {
  getFavorites: () => read(FAVORITES_KEY, []),
  toggleFavorite: (id) => {
    const favorites = read(FAVORITES_KEY, []);
    const next = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];
    write(FAVORITES_KEY, next);
    return next;
  },
  getCart: () => read(CART_KEY, {}),
  setCartItem: (id, quantity) => {
    const cart = read(CART_KEY, {});
    if (quantity <= 0) delete cart[id];
    else cart[id] = quantity;
    write(CART_KEY, cart);
  },
};
