import BasePage from '../core/base-page';
class ProductCard extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    this.product = this.product || JSON.parse(this.getAttribute('product') || '{}');
    this.getProps();
    this.onReady();
    if (window.app?.status === 'ready') {
    } else {
      document.addEventListener('theme::ready', () => this.onReady(), { once: true });
    }
  }
  getProps() {
    const attrs = ['showQuantity', 'shadowOnHover', 'horizontal', 'fullImage', 'hideAddBtn', 'minimal', 'isSpecial'];
    attrs.forEach(attr => this[attr] = this.hasAttribute(attr));
  }
  onReady() {
    const { config, url, lang, storage } = salla;
    this.fitImageHeight = config.get('store.settings.product.fit_type');
    this.placeholder = url.asset(config.get('theme.settings.placeholder'));
    this.source = config.get("page.slug");
    this.isInWishlist = !config.isGuest() && storage.get('salla::wishlist', []).includes(Number(this.product.id));
    if (this.source === "landing-page") {
      this.hideAddBtn = true;
      this.showQuantity = window.showQuantity;
    }
    lang.onLoaded(() => {
      this.remained = lang.get('pages.products.remained');
      this.donationAmount = lang.get('pages.products.donation_amount');
      this.startingPrice = lang.get('pages.products.starting_price');
      this.addToCart = lang.get('pages.cart.add_to_cart');
      this.outOfStock = lang.get('pages.products.out_of_stock');
      this.render();
    });
  }
  formatDate(dateStr) {
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }
  getProductBadge() {
    const { promotion_title, quantity, is_out_of_stock } = this.product;
    if (promotion_title) {
      return `<div class="s-product-card-promotion-title">${promotion_title}</div>`;
    }
    if (this.showQuantity && quantity) {
      return `<div class="s-product-card-quantity">${this.remained} ${salla.helpers.number(quantity)}</div>`;
    }
    if (this.showQuantity && is_out_of_stock) {
      return `<div class="s-product-card-out-badge">${this.outOfStock}</div>`;
    }
    return '';
  }
  getPriceFormat(price) {
    if (!price || price === 0) {
      return salla.config.get('store.settings.product.show_price_as_dash') ? '-' : '';
    }
    return salla.money(price);
  }
  getProductPrice() {
    const { is_on_sale, sale_price, regular_price, starting_price, price } = this.product;
    if (is_on_sale) {
      return `
        <div class="s-product-card-sale-price">
          <h4>${this.getPriceFormat(sale_price)}</h4>
          <span>${this.getPriceFormat(regular_price)}</span>
        </div>`;
    }
    if (starting_price) {
      return `
        <div class="s-product-card-starting-price">
          <p>${this.startingPrice}</p>
          <h4>${this.getPriceFormat(starting_price)}</h4>
        </div>`;
    }
    return `<h4 class="s-product-card-price">${this.getPriceFormat(price)}</h4>`;
  }
  getAddButtonLabel() {
    const { status, type } = this.product;

    if (status === 'sale') {
      return type === 'booking'
        ? salla.lang.get('pages.cart.book_now')
        : salla.lang.get('pages.cart.add_to_cart');
    }

    return type !== 'donating'
      ? salla.lang.get('pages.products.out_of_stock')
      : salla.lang.get('pages.products.donation_exceed');
  }
  initCircleBar() {
    const bar = this.querySelector('.s-product-card-content-pie-svg-bar');
    if (!bar) return;

    const qty = this.product.quantity || 0;
    const total = qty > 100 ? qty * 2 : 100;
    const percent = (qty / total) * 100;
    bar.style.strokeDashoffset = 100 - percent;
  }

  bindDonationInputEvents() {
    this.querySelectorAll('[name="donating_amount"]').forEach(input => {
      input.addEventListener('input', e => {
        salla.helpers.inputDigitsOnly(e.target);
        const btn = e.target.closest('.s-product-card-content').querySelector('salla-add-product-button');
        btn.setAttribute('donating-amount', e.target.value);
      });
    });
  }

  render() {
    const { image, name, url, subtitle, donation, rating, quantity, discount_ends, id, type, status } = this.product;
    this.className = 's-product-card-entry';
    this.setAttribute('id', id);
    const formClasses = [
      'h-full', 'flex', 'flex-col', 'donating-wrap', 'form', 'product-form',
      !this.horizontal && !this.fullImage && !this.minimal && 's-product-card-vertical',
      this.horizontal && !this.fullImage && !this.minimal && 's-product-card-horizontal',
      this.fitImageHeight && !this.isSpecial && !this.fullImage && !this.minimal && 's-product-card-fit-height',
      this.isSpecial && 's-product-card-special',
      this.fullImage && 's-product-card-full-image',
      this.minimal && 's-product-card-minimal',
      donation && 's-product-card-donation',
      this.shadowOnHover && 's-product-card-shadow',
      this.product.is_out_of_stock && 's-product-card-out-of-stock',
    ].filter(Boolean).join(' ');
    const imageClass = salla.url.is_placeholder(image?.url) ? 'contain' : this.fitImageHeight || 'cover';
    this.innerHTML = `
        <form class="${formClasses}" enctype="multipart/form-data" method="post" onchange="salla.product.getPrice(new FormData(event.currentTarget))" onsubmit="return salla.form.onSubmit('cart.addItem', event)">

      <div class="${this.fullImage ? 's-product-card-image-full' : 's-product-card-image'} im_cart relative">
      <a href="${url}" class="relative">
  <img id="product-img-${id}" 
       class="s-product-card-image-${imageClass}" 
       src="${this.placeholder}" 
       alt="${image?.alt || name}" 
       width="500" height="500" loading="lazy"
       style="opacity: 0;" />
  </a>
  ${!this.fullImage && !this.minimal ? this.getProductBadge() : ''}

          
        ${this.fullImage ? `<a href="${url}" class="s-product-card-overlay" aria-label="${name}"></a>` : ''}
      </div>
      <div class="s-product-card-content">
        ${this.isSpecial && quantity ? this.getSpecialPie(quantity) : ''}
        <div class="s-product-card-content-main ${this.isSpecial ? 's-product-card-content-extra-padding' : ''}">
        ${this.product.category?.name || !this.product.quantity ? `
        <div class="center-between" >
              ${this.product.category?.name ? `<a href="${this.product.category?.url}" class=" text-xs p-1 leading-none rounded-sm">${this.product.category?.name}</a>` : ""}
              ${!this.product.quantity ? `<span class="text-xxs">${this.remained} (<i class="sicon-delivery-parcel2 text-primary-l"></i>${" "}${salla.helpers.number(this.product.quantity ? salla.helpers.number(this.product.quantity) : 200)})</span>` : ``}
                </div>` : ``}
          <h3 class="s-product-card-content-title"><a href="${url}">${name}</a></h3>
          ${this.product?.subtitle && !this.minimal ? `<p class="s-product-card-content-subtitle opacity-80">${subtitle}</p>` : ''}
          </div>
        ${donation && !this.minimal && !this.fullImage ? this.getDonationUI(donation) : ''}
        <div class="s-product-card-content-sub ${this.isSpecial ? 's-product-card-content-extra-padding' : ''}">
          ${!donation?.can_donate ? this.getProductPrice() : ''}
          ${rating?.stars ? `<div class="s-product-card-rating"><i class="sicon-star2 before:text-orange-300"></i><span>${rating.stars}</span></div>` : ''}
        </div>
        ${this.isSpecial && discount_ends ? `<salla-count-down date="${this.formatDate(discount_ends)}" end-of-day boxed labeled></salla-count-down>` : ''}
        ${!this.hideAddBtn ? this.getAddToCartSection() : ''}
      </div>
      </form>
    `;
    this.bindDonationInputEvents();
    if (quantity && this.isSpecial) this.initCircleBar();
    const img = this.querySelector(`#product-img-${id}`);
    if (img) {
      const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            img.src = this.product?.image?.url;
            img.onload = () => {
              img.style.opacity = 1;
            };
            observer.unobserve(img);
          }
        });
      });
      observer.observe(img);
    }
  }
  getWishlistButton() {
    const iconClass = this.isInWishlist ? 's-product-card-wishlist-added pulse-anime' : 'not-added un-favorited';
    return `<salla-button shape="icon" fill="outline" color="light" name="product-name-${this.product.id}" aria-label="Add or remove to wishlist" class="s-product-card-wishlist-btn animated ${iconClass}" onclick="salla.wishlist.toggle(${this.product.id})" data-id="${this.product.id}"> <i class="sicon-heart"></i> </salla-button>`;
  }
  getSpecialPie(quantity) {
    return `
      <div class="s-product-card-content-pie">
        <span><b>${salla.helpers.number(quantity)}</b> ${this.remained}</span>
        <svg viewBox="-2 -1 36 34" class="s-product-card-content-pie-svg">
          <circle cx="16" cy="16" r="15.9155" class="s-product-card-content-pie-svg-base" />
          <circle cx="16" cy="16" r="15.9155" class="s-product-card-content-pie-svg-bar" />
        </svg>
      </div>`;
  }
  getDonationUI(donation) {
    if (!donation.can_donate) return '';
    return `
      <salla-progress-bar donation='${JSON.stringify(donation)}'></salla-progress-bar>
      <div class="s-product-card-donation-input">
        <label for="donation-amount-${this.product.id}">${this.donationAmount} <span>*</span></label>
        <input type="text" name="donating_amount" id="donation-amount-${this.product.id}" class="s-form-control" placeholder="${this.donationAmount}" />
      </div>`;
  }
  getAddToCartSection() {
    return `
      <div class="s-product-card-content-footer gap-2">
        <salla-add-product-button width="wide"
          product-id="${this.product.id}"
          product-status="${this.product.status}"
          product-type="${this.product.type}">${this.product.status == 'sale' ?
        `<i class="text-base sicon-${this.product.type == 'booking' ? 'calendar-time' : 'shopping-bag'}"></i>` : ``
      }
                <span>${this.product.add_to_cart_label ? this.product.add_to_cart_label : this.getAddButtonLabel()}</span>
        </salla-add-product-button>
        ${this.horizontal || this.fullImage ? this.getWishlistButton() : ''}
      </div>`;
  }
}
customElements.define('custom-salla-product-card', ProductCard);