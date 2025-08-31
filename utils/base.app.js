import AppHelpers from './app-helpers.js';
class App extends AppHelpers {
        constructor() {
                super();
                window.app = this;
                this.wishlistListenersAttached = false;
                this.mobileMenuInitialized = false;
                this._initializeLanguage();
        }

        _initializeLanguage() {
                salla.lang.onLoaded(() => {
                        const translations = {
                                'pages.products.copied': { ar: 'تم نسخ الكوبون:', en: 'Coupon copied:' },
                                'pages.products.vuick_view': { ar: 'الرؤية السريعة', en: 'Quick View' },
                                'pages.products.discountma': { ar: 'خصم', en: 'Sale' },
                                'pages.products.related_products': { ar: 'المنتجات المشابهة', en: 'Related Products' },
                                'pages.products.add_to_wishlist': { ar: 'إضافة إلى المفضلة', en: 'Add to Wishlist' },
                                'pages.order.quntatysold': { ar: 'قطعه تم شراؤها', en: 'Purchased Piece' },
                                'pages.order.product_percent': { ar: 'أصلي 100%', en: '100% original' },
                                'pages.order.product_percent_txt': { ar: 'للمزيد من ', en: 'For more' },
                        };
                        Object.entries(translations).forEach(([key, value]) => salla.lang.add(key, value));
                });
        }

        async loadTheApp() {
                app.watchElements({
                        tooltipToggleHover: 'tooltip-toggle--clickable'
                });
                app.commonThings();
                app.initiateNotifier();
                if (typeof header_is_sticky !== 'undefined' && header_is_sticky) {
                        app.initiateStickyMenu();
                }
                app.initAddToCart();
                app.Wh__footer();
                app.initiateAdAlert();
                app.initiateDropdowns();
                app.initiateModals();
                app.initiateCollapse();
                app.initAttachWishlistListeners();
                app.loadModalImgOnclick();
                salla.comment.event.onAdded(() => window.location.reload());
                await this.setupDynamicImports();
                app.status = 'ready';
                document.dispatchEvent(new CustomEvent('theme::ready'));
                app.log('Theme Loaded 🎉');
        }

        async setupDynamicImports() {
                // MobileMenu: Handled in initiateMobileMenu
                await this.initiateMobileMenu();

                // Swal: Load on notification trigger
                salla.notify.setNotifier(async (message, type) => {
                        if (!app.Swal) {
                                const { default: Swal } = await import('sweetalert2');
                                app.Swal = Swal;
                        }
                        if (typeof message === 'object') return app.Swal.fire(message).then(type);
                        return app.Swal.fire({
                                toast: true,
                                position: salla.config.get('theme.is_rtl') ? 'top-start' : 'top-end',
                                icon: type,
                                title: message,
                                showConfirmButton: false,
                                timer: 2000,
                                timerProgressBar: true,
                                didOpen: toast => {
                                        toast.addEventListener('mouseenter', app.Swal.stopTimer);
                                        toast.addEventListener('mouseleave', app.Swal.resumeTimer);
                                },
                        });
                });

                // Anime: Load when elements with data-anime are visible
                const animeElements = document.querySelectorAll('[data-anime]');
                if (animeElements.length) {
                        const observer = new IntersectionObserver(async (entries, observer) => {
                                entries.forEach(entry => {
                                        if (entry.isIntersecting) {
                                                import('./partials/anime.js').then(({ default: Anime }) => {
                                                        app.Anime = Anime;
                                                        animeElements.forEach(el => {
                                                                if (el.dataset.anime) {
                                                                        app.anime(el, JSON.parse(el.dataset.anime));
                                                                }
                                                        });
                                                });
                                                observer.disconnect();
                                        }
                                });
                        }, { threshold: 0.1 });
                        animeElements.forEach(el => observer.observe(el));
                }

                // initTootTip: Load on click of tooltip-toggle--clickable
                const tooltipElements = document.querySelectorAll('.tooltip-toggle--clickable');
                if (tooltipElements.length) {
                        tooltipElements.forEach(el => {
                                app.onClick(el, async () => {
                                        if (!app.initTootTip) {
                                                const { default: initTootTip } = await import('./partials/tooltip.js');
                                                app.initTootTip = initTootTip;
                                                await initTootTip();
                                        }
                                });
                        });
                }
        }
        async initiateMobileMenu() {
                if (this.mobileMenuInitialized) return;
                let trigger = document.querySelector("a[href='#mobile-menu']");
                if (!trigger) {
                        console.warn("زر فتح القايمة (a[href='#mobile-menu']) مش موجود.");
                        return;
                }

                try {
                        const menu = await this.isElementLoaded("#mobile-menu");
                        let mobileMenu = null;
                        let drawer = null;

                        trigger.addEventListener("click", async e => {
                                e.preventDefault();
                                try {
                                        // تحميل موديول mmenu-light لو لسه متمحلش
                                        if (!app.MobileMenu) {
                                                const { default: MobileMenu } = await import("mmenu-light");
                                                app.MobileMenu = MobileMenu;
                                        }
                                        // تهيئة القايمة لو لسه متعملتش
                                        if (!mobileMenu) {
                                                mobileMenu = new app.MobileMenu(menu, "(max-width: 1024px)", { slidingSubmenus: false });
                                                salla?.lang?.onLoaded(() => {
                                                        mobileMenu.navigation({ title: salla.lang.get("blocks.header.main_menu") || "القائمة الرئيسية" });
                                                });
                                                drawer = mobileMenu.offcanvas({ position: salla?.config?.get("theme.is_rtl") ? "right" : "left" });
                                        }
                                        document.body.classList.add("menu-opened");
                                        drawer.open();
                                        // إضافة السمعانات لزرار الإغلاق لو لسه متتحطش
                                        if (!this.closeListenersAttached) {
                                                document.querySelectorAll(".close-mobile-menu").forEach(closeBtn => {
                                                        closeBtn.addEventListener("click", e => {
                                                                e.preventDefault();
                                                                document.body.classList.remove("menu-opened");
                                                                drawer.close();
                                                        });
                                                });
                                                this.closeListenersAttached = true;
                                        }
                                        console.log("القايمة اتفتحت بنجاح.");
                                } catch (error) {
                                        console.error("خطأ في فتح القايمة:", error);
                                }
                        });
                        this.mobileMenuInitialized = true;
                } catch (error) {
                        console.warn("فشل تحميل عنصر #mobile-menu:", error);
                }
        }

        log(message) {
                salla.log(`ThemeApp(Raed)::${message}`);
                return this;
        }

        loadModalImgOnclick() {
                document.querySelectorAll('.load-img-onclick').forEach(link => {
                        link.addEventListener('click', event => {
                                event.preventDefault();
                                const modal = document.querySelector(`#${link.dataset.modalId}`);
                                if (!modal) return;
                                const img = modal.querySelector('img');
                                if (!img.classList.contains('loaded')) {
                                        img.src = img.dataset.src;
                                        img.classList.add('loaded');
                                }
                                modal.open?.();
                        });
                });
        }

        commonThings() {
                app.cleanContentArticles('.content-entry');
        }

        cleanContentArticles(selector) {
                document.querySelectorAll(selector).forEach(article => {
                        article.innerHTML = article.innerHTML.replace(/\ /g, ' ');
                });
        }

        async colorTheme() {
                const select = document.getElementById('theme-switcher');
                if (!select) return;
                const root = document.documentElement;
                const savedTheme = localStorage.getItem('theme');
                if (savedTheme) {
                        root.setAttribute('data-theme', savedTheme);
                        select.value = savedTheme;
                }
                select.addEventListener('change', () => {
                        const theme = select.value;
                        if (theme) {
                                root.setAttribute('data-theme', theme);
                                localStorage.setItem('theme', theme);
                        } else {
                                root.removeAttribute('data-theme');
                                localStorage.removeItem('theme');
                        }
                });
        }

        async isElementLoaded(selector, timeout = 5000) {
                const el = document.querySelector(selector);
                if (el) return el;
                return new Promise((resolve, reject) => {
                        const observer = new MutationObserver(() => {
                                const el = document.querySelector(selector);
                                if (el) {
                                        observer.disconnect();
                                        resolve(el);
                                }
                        });
                        observer.observe(document.body, { childList: true, subtree: true });
                        setTimeout(() => {
                                observer.disconnect();
                                reject(new Error('Element not found'));
                        }, timeout);
                });
        }

        copyToClipboard(event) {
                event.preventDefault();
                const btn = event.currentTarget;
                navigator.clipboard.writeText(btn.dataset.content).then(() => {
                        app.toggleElementClassIf(btn, 'copied', 'code-to-copy', () => true);
                        setTimeout(() => app.toggleElementClassIf(btn, 'code-to-copy', 'copied', () => true), 1000);
                }).catch(() => app.log('Clipboard copy failed'));
        }


        initAttachWishlistListeners() {
                if (app.wishlistListenersAttached) return;
                const toggleFavoriteIcon = (id, isAdded = true) => {
                        document.querySelectorAll(`.s-product-card-wishlist-btn[data-id="${id}"]`).forEach(btn => {
                                app.toggleElementClassIf(btn, 's-product-card-wishlist-added', 'not-added', () => isAdded);
                                app.toggleElementClassIf(btn, 'pulse-anime', 'un-favorited', () => isAdded);
                        });
                };
                salla.wishlist.event.onAdded((_, id) => toggleFavoriteIcon(id));
                salla.wishlist.event.onRemoved((_, id) => toggleFavoriteIcon(id, false));
                app.wishlistListenersAttached = true;
        }

        initiateStickyMenu() {
                const header = app.element('#mainnav');
                if (!header) return;
                const inner = header.querySelector('.inner');
                if (!inner) return;

                const setHeight = () => {
                        header.style.height = `${inner.clientHeight}px`;
                };

                window.addEventListener('load', () => setTimeout(setHeight, 500), { once: true });
                window.addEventListener('resize', app.throttle(setHeight, 100));
                window.addEventListener('scroll', () => {
                        const scrollY = window.scrollY;
                        const headerTop = header.offsetTop + inner.clientHeight;
                        header.classList.toggle('fixed-pinned', scrollY >= headerTop);
                        header.classList.toggle('animated', scrollY >= headerTop);
                        header.classList.toggle('fixed-header', scrollY >= 200);
                        header.classList.toggle('absolute__header', scrollY < 200 && header.classList.contains('index_abso'));
                        header.classList.toggle('absolute', scrollY < 200 && header.classList.contains('index_abso'));
                }, { passive: true });
        }

        initiateAdAlert() {
                const ad = app.element('.salla-advertisement');
                if (!ad || salla.storage.get(`statusAd-${ad.dataset.id}`)) return;

                ad.classList.remove('hidden');
                app.onClick('.ad-close', async event => {
                        event.preventDefault();
                        salla.storage.set(`statusAd-${ad.dataset.id}`, 'dismissed');
                        if (!app.Anime) {
                                const { default: Anime } = await import('./partials/anime.js');
                                app.Anime = Anime;
                        }
                        app.Anime({
                                targets: ad,
                                opacity: [1, 0],
                                height: [ad.clientHeight, 0],
                                duration: 300,
                                easing: 'easeInOutQuad',
                        });
                });
        }

        initiateDropdowns() {
                app.onClick('.dropdown__trigger', ({ target: btn }) => {
                        const dropdown = btn.parentElement;
                        dropdown.classList.toggle('is-opened');
                        document.body.classList.toggle('dropdown--is-opened');
                        const closeHandler = ({ target: el }) => {
                                if (!el.closest('.dropdown__menu') || el.classList.contains('dropdown__close')) {
                                        dropdown.classList.remove('is-opened');
                                        document.body.classList.remove('dropdown--is-opened');
                                        window.removeEventListener('click', closeHandler);
                                }
                        };
                        window.addEventListener('click', closeHandler);
                });
        }

        initiateModals() {
                app.onClick('[data-modal-trigger]', ({ target }) => {
                        const modal = `#${target.dataset.modalTrigger}`;
                        app.removeClass(modal, 'hidden');
                        setTimeout(() => app.toggleModal(modal, true));
                });
                app.onClick('[data-close-modal]', ({ target }) => app.toggleModal(`#${target.dataset.closeModal}`, false));
        }

        toggleModal(id, isOpen) {
                app.toggleClassIf(`${id} .s-salla-modal-overlay`, 'ease-out duration-300 opacity-100', 'opacity-0', () => isOpen)
                        .toggleClassIf(
                                `${id} .s-salla-modal-body`,
                                'ease-out duration-300 opacity-100 translate-y-0 sm:scale-100',
                                'opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95',
                                () => isOpen
                        )
                        .toggleElementClassIf(document.body, 'modal-is-open', 'modal-is-closed', () => isOpen);
                if (!isOpen) setTimeout(() => app.addClass(id, 'hidden'), 350);
        }

        initiateCollapse() {
                document.querySelectorAll('.btn--collapse').forEach(trigger => {
                        const content = document.querySelector(`#${trigger.dataset.show}`);
                        if (!content) return;
                        let isOpen = false;

                        trigger.addEventListener('click', async () => {
                                isOpen = !isOpen;
                                app.toggleElementClassIf([content, trigger], 'is-closed', 'is-opened', () => isOpen);
                                if (!app.Anime) {
                                        const { default: Anime } = await import('./partials/anime.js');
                                        app.Anime = Anime;
                                }
                                app.Anime({
                                        targets: content,
                                        height: isOpen ? content.scrollHeight : 0,
                                        opacity: isOpen ? [0, 1] : [1, 0],
                                        duration: 225,
                                        easing: 'easeOutQuart',
                                });
                        });
                });
        }

        anime(selector, options = null) {
                if (!app.Anime) {
                        console.warn('Anime module not loaded yet. Please wait for the element to be visible.');
                        return;
                }
                const animeInstance = new app.Anime(selector, options);
                return options === false ? animeInstance : animeInstance.play();
        }

        initAddToCart() {
                salla.cart.event.onUpdated(summary => {
                        const totalEls = document.querySelectorAll('[data-cart-total]');
                        const countEls = document.querySelectorAll('[data-cart-count]');
                        totalEls.forEach(el => (el.innerHTML = salla.money(summary.total)));
                        countEls.forEach(el => (el.innerText = salla.helpers.number(summary.count)));
                });

                salla.cart.event.onItemAdded(async (response, prodId) => {
                        const cartSummary = app.element('salla-cart-summary');
                        const productImg = app.element(`#product-${prodId} img`);
                        if (cartSummary && productImg) {
                                if (!app.Anime) {
                                        const { default: Anime } = await import('./partials/anime.js');
                                        app.Anime = Anime;
                                }
                                cartSummary.animateToCart(productImg);
                        }
                });
        }
        Wh__footer() {
                app.all('.Wh__footer_accordion_item_header', header => {
                        app.onClick(header, () => {
                                const content = header.nextElementSibling;
                                if (!content) return;
                                content.style.maxHeight = content.style.maxHeight ? null : `${content.scrollHeight}px`;
                                header.classList.toggle('active');
                        });
                });
        }
}

salla.onReady(() => new App().loadTheApp());