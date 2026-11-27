import Swal from 'sweetalert2';


export const toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

export const confirmDialog = async ({
  title,
  text,
  icon = 'question',
  confirmButtonText = 'Yes, proceed',
  cancelButtonText = 'Cancel',
  isDanger = false,
}) => {
  return Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonColor: isDanger ? '#ef4444' : '#0D9488',
    cancelButtonColor: '#6b7280',
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true,
    customClass: {
      popup: 'rounded-2xl font-sans',
      title: 'text-primary font-bold',
      confirmButton: 'rounded-lg px-4 py-2 font-bold shadow-sm',
      cancelButton: 'rounded-lg px-4 py-2 font-semibold',
    },
  });
};

export default Swal;

