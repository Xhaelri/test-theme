export default function initCartEvents(app) {
  salla.cart.event.onUpdated((summary) => {
    document.querySelectorAll('[data-cart-total]').forEach(el => {
      el.innerHTML = salla.money(summary.total);
    });

    document.querySelectorAll('[data-cart-count]').forEach(el => {
      el.innerText = salla.helpers.number(summary.count);
    });
  });

  salla.cart.event.onItemAdded((response, prodId) => {
    app.element('salla-cart-summary')
      .animateToCart(app.element(`#product-${prodId} img`));
  });
}
