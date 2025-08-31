export default function initWishlistListeners(app) {
  let isListenerAttached = false;

  function toggleFavoriteIcon(id, isAdded = true) {
    document.querySelectorAll(`.s-product-card-wishlist-btn[data-id="${id}"]`).forEach(btn => {
      app.toggleElementClassIf(btn, 's-product-card-wishlist-added', 'not-added', () => isAdded);
      app.toggleElementClassIf(btn, 'pulse-anime', 'un-favorited', () => isAdded);
    });
  }

  if (!isListenerAttached) {
    salla.wishlist.event.onAdded((event, id) => toggleFavoriteIcon(id));
    salla.wishlist.event.onRemoved((event, id) => toggleFavoriteIcon(id, false));
    isListenerAttached = true;
  }
}
