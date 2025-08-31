import Anime from '../partials/anime';
import AppHelpers from "./app-helpers";
import initWishlistListeners from '../services/wishlist.js';
import initStickyMenu from '../services/sticky-header.js';
import initModals from '../services/modals.js';
import initCartEvents from '../services/cart.js';
import initDropdowns from '../services/dropdowns.js';
import initMobileMenu from '../services/mobile-menu.js';
import loadModalImgOnclick from '../services/loade_image_onclick';
import initiateCollapse from '../services/initiateCollapse';
import initNotifier from '../services/notifier';


class App extends AppHelpers {
  constructor() {
    super();
    window.app = this;
  }

  loadTheApp() {
    this.commonThings();
    initNotifier();
    initMobileMenu(this);
    if (header_is_sticky) {
      initStickyMenu(this);
    }
    initCartEvents(this);
    initDropdowns(this);
    initModals(this);
    initWishlistListeners(this);
    loadModalImgOnclick(this);
    initiateCollapse(this);
    salla.comment.event.onAdded(() => window.location.reload());
    this.status = 'ready';
    document.dispatchEvent(new CustomEvent('theme::ready'));
    this.log('Theme Loaded 🎉');
  }

  log(message) {
    salla.log(`ThemeApp(Raed)::${message}`);
    return this;
  }


  commonThings() {
    this.cleanContentArticles('.content-entry');
  }

  cleanContentArticles(elementsSelector) {
    let articleElements = document.querySelectorAll(elementsSelector);

    if (articleElements.length) {
      articleElements.forEach(article => {
        article.innerHTML = article.innerHTML.replace(/\&nbsp;/g, ' ')
      })
    }
  }

  isElementLoaded(selector) {
    return new Promise((resolve => {
      const interval = setInterval(() => {
        if (document.querySelector(selector)) {
          clearInterval(interval)
          return resolve(document.querySelector(selector))
        }
      }, 160)
    }))
  };

  copyToClipboard(event) {
    event.preventDefault();
    let aux = document.createElement("input"),
      btn = event.currentTarget;
    aux.setAttribute("value", btn.dataset.content);
    document.body.appendChild(aux);
    aux.select();
    document.execCommand("copy");
    document.body.removeChild(aux);
    this.toggleElementClassIf(btn, 'copied', 'code-to-copy', () => true);
    setTimeout(() => {
      this.toggleElementClassIf(btn, 'code-to-copy', 'copied', () => true)
    }, 1000);
  }
  setHeaderHeight() {
    let height = this.element('#mainnav .inner').clientHeight,
      header = this.element('#mainnav');
    header.style.height = height + 'px';
  }


  toggleModal(id, isOpen) {
    this.toggleClassIf(`${id} .s-salla-modal-overlay`, 'ease-out duration-300 opacity-100', 'opacity-0', () => isOpen)
      .toggleClassIf(`${id} .s-salla-modal-body`,
        'ease-out duration-300 opacity-100 translate-y-0 sm:scale-100', //add these classes
        'opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95', //remove these classes
        () => isOpen)
      .toggleElementClassIf(document.body, 'modal-is-open', 'modal-is-closed', () => isOpen);
    if (!isOpen) {
      setTimeout(() => this.addClass(id, 'hidden'), 350);
    }
  }
  anime(selector, options = null) {
    let anime = new Anime(selector, options);
    return options === false ? anime : anime.play();
  }

}

salla.onReady(() => (new App).loadTheApp());



// | الميزة                | قبل refactor | بعد refactor (تقريبي) |
// | --------------------- | ------------ | --------------------- |
// | حجم ملف JS الرئيسي    | 300+ KB      | ممكن 150–200 KB       |
// | JS Execution Time     | عالي         | أقل بـ 15–30%         |
// | سهولة تطبيق Lazy Load | صعب          | سهل جدًا              |
// | PageSpeed Insights    | متوسط        | ممكن يزيد 10–20 نقطة  |
