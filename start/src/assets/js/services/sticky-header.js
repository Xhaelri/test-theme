export default function initStickyMenu(app) {
  const header = app.element('#mainnav');
  const inner = app.element('#mainnav .inner');

  if (!header || !inner) return;

  const height = inner.clientHeight;

  const setHeaderHeight = () => {
    const innerHeight = app.element('#mainnav .inner')?.clientHeight;
    if (innerHeight) header.style.height = innerHeight + 'px';
  };

  window.addEventListener('load', () => setTimeout(setHeaderHeight, 500));
  window.addEventListener('resize', setHeaderHeight);

  window.addEventListener(
    'scroll',
    () => {
      const scrollY = window.scrollY;
      if (scrollY >= header.offsetTop + height) {
        header.classList.add('fixed-pinned', 'animated');
      } else {
        header.classList.remove('fixed-pinned');
      }

      if (scrollY >= 200) {
        header.classList.add('fixed-header');
      } else {
        header.classList.remove('fixed-header', 'animated');
      }
    },
    { passive: true }
  );
}
