export default function initModals(app) {
  app.onClick('[data-modal-trigger]', (e) => {
    const id = '#' + e.target.dataset.modalTrigger;
    app.removeClass(id, 'hidden');
    setTimeout(() => app.toggleModal(id, true));
  });

  salla.event.document.onClick('[data-close-modal]', (e) => {
    const id = '#' + e.target.dataset.closeModal;
    app.toggleModal('#' + id, false);
  });
}
