export default function initDropdowns(app) {
  app.onClick('.dropdown__trigger', ({ target: btn }) => {
    btn.parentElement.classList.toggle('is-opened');
    document.body.classList.toggle('dropdown--is-opened');

    // Close on outside click
    window.addEventListener('click', ({ target: element }) => {
      if (
        !element.closest('.dropdown__menu') &&
        element !== btn ||
        element.classList.contains('dropdown__close')
      ) {
        btn.parentElement.classList.remove('is-opened');
        document.body.classList.remove('dropdown--is-opened');
      }
    });
  });
}
