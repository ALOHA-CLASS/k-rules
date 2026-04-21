import Swal from 'sweetalert2';

/**
 * 국룰 관리자 공통 알림 모듈 (SweetAlert2)
 */

const THEME = {
  confirmButtonColor: '#171717',
  cancelButtonColor:  '#e5e5e5',
  denyButtonColor:    '#dc2626',
  background:         '#ffffff',
  color:              '#1a1a1a',
};

const base = (opts = {}) => ({
  confirmButtonColor: THEME.confirmButtonColor,
  cancelButtonColor:  THEME.cancelButtonColor,
  denyButtonColor:    THEME.denyButtonColor,
  background:         THEME.background,
  color:              THEME.color,
  buttonsStyling: true,
  ...opts,
});

export const showAlert   = (text, title = '알림')      => Swal.fire(base({ icon: 'info',    title, text, confirmButtonText: '확인' }));
export const showSuccess = (text, title = '완료')      => Swal.fire(base({ icon: 'success', title, text, confirmButtonText: '확인' }));
export const showWarning = (text, title = '확인 필요') => Swal.fire(base({ icon: 'warning', title, text, confirmButtonText: '확인' }));
export const showError   = (text, title = '오류')      => Swal.fire(base({ icon: 'error',   title, text: text || '잠시 후 다시 시도해 주세요.', confirmButtonText: '확인' }));

export const showConfirm = async (text, {
  title = '확인', confirmText = '확인', cancelText = '취소',
  icon = 'question', danger = false,
} = {}) => {
  const res = await Swal.fire(base({
    icon, title, text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    confirmButtonColor: danger ? THEME.denyButtonColor : THEME.confirmButtonColor,
  }));
  return res.isConfirmed;
};

export const showToast = (text, icon = 'success') => {
  const Toast = Swal.mixin({
    toast: true, position: 'top-end',
    showConfirmButton: false, timer: 2200, timerProgressBar: true,
    background: THEME.background, color: THEME.color,
  });
  return Toast.fire({ icon, title: text });
};

export const showApiError = (err, fallback = '요청을 처리하지 못했습니다.') => {
  const msg = err?.response?.data?.message || err?.response?.data?.error || err?.message || fallback;
  return showError(msg);
};

export default { alert: showAlert, success: showSuccess, warning: showWarning, error: showError, confirm: showConfirm, toast: showToast, apiError: showApiError };
