import MobileMenu from 'mmenu-light';
export default function initMobileMenu(app) {
  app.isElementLoaded('#mobile-menu').then((menu) => {
    const mobileMenu = new MobileMenu(menu, "(max-width: 1024px)", "( slidingSubmenus: false)");

    salla.lang.onLoaded(() => {
      mobileMenu.navigation({ title: salla.lang.get('blocks.header.main_menu') });
    });

    const drawer = mobileMenu.offcanvas({
      position: salla.config.get('theme.is_rtl') ? "right" : 'left',
    });

    app.onClick("a[href='#mobile-menu']", (event) => {
      document.body.classList.add('menu-opened');
      event.preventDefault();
      drawer.open();
    });

    app.onClick(".close-mobile-menu", (event) => {
      document.body.classList.remove('menu-opened');
      event.preventDefault();
      drawer.close();
    });
  });
}
