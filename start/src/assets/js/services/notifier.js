import Swal from 'sweetalert2';

/**
 * Initializes the toast notifier using SweetAlert2
 */
export default function initNotifier() {
  salla.notify.setNotifier(function (message, type, data) {
    if (typeof message === 'object') {
      return Swal.fire(message).then(type);
    }

    return Swal.mixin({
      toast: true,
      position: salla.config.get('theme.is_rtl') ? 'top-start' : 'top-end',
      showConfirmButton: false,
      timer: 2000,
      timerProgressBar: true,
      showCloseButton: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      }
    }).fire({
      icon: type,
      title: message,
    });
  });
}
