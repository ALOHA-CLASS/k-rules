import Swal from 'sweetalert2';

/**
 * 국룰.com 공통 알림 모듈 (SweetAlert2 기반)
 * - 모든 alert/confirm 을 이 모듈로 대체
 * - Tailwind 미사용, SweetAlert 기본 스타일 + 국룰 테마 조정
 */

const THEME = {
  fontFamily: "'GmarketSans','Pretendard',sans-serif",
  confirmButtonColor: '#171717',   // neutral-900
  cancelButtonColor:  '#e5e5e5',   // neutral-200
  denyButtonColor:    '#dc2626',   // red-600
  iconColor:          '#c96442',
  background:         '#faf9f6',
  color:              '#1a1a1a',
};

const base = (opts = {}) => ({
  confirmButtonColor: THEME.confirmButtonColor,
  cancelButtonColor:  THEME.cancelButtonColor,
  denyButtonColor:    THEME.denyButtonColor,
  background:         THEME.background,
  color:              THEME.color,
  customClass: {
    popup: 'krules-swal-popup',
    title: 'krules-swal-title',
    htmlContainer: 'krules-swal-text',
    confirmButton: 'krules-swal-btn-primary',
    cancelButton:  'krules-swal-btn-ghost',
    denyButton:    'krules-swal-btn-danger',
  },
  buttonsStyling: true,
  ...opts,
});

/** 기본 정보 알림 */
export const showAlert = (text, title = '알림') =>
  Swal.fire(base({ icon: 'info', title, text, confirmButtonText: '확인' }));

/** 성공 */
export const showSuccess = (text, title = '완료') =>
  Swal.fire(base({ icon: 'success', title, text, confirmButtonText: '확인' }));

/** 경고 */
export const showWarning = (text, title = '확인 필요') =>
  Swal.fire(base({ icon: 'warning', title, text, confirmButtonText: '확인' }));

/** 에러 */
export const showError = (text, title = '오류') =>
  Swal.fire(base({ icon: 'error', title, text: text || '잠시 후 다시 시도해 주세요.', confirmButtonText: '확인' }));

/**
 * 확인 다이얼로그
 * @returns {Promise<boolean>} true: 확인, false: 취소
 */
export const showConfirm = async (text, {
  title = '확인',
  confirmText = '확인',
  cancelText = '취소',
  icon = 'question',
  danger = false,
} = {}) => {
  const res = await Swal.fire(base({
    icon,
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    confirmButtonColor: danger ? THEME.denyButtonColor : THEME.confirmButtonColor,
  }));
  return res.isConfirmed;
};

/** 상단 토스트 */
export const showToast = (text, icon = 'success') => {
  const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 2200,
    timerProgressBar: true,
    background: THEME.background,
    color: THEME.color,
    customClass: { popup: 'krules-swal-toast' },
  });
  return Toast.fire({ icon, title: text });
};

/** axios 에러 → showError 로 변환 */
export const showApiError = (err, fallback = '요청을 처리하지 못했습니다.') => {
  const msg =
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    fallback;
  return showError(msg);
};

export default {
  alert: showAlert,
  success: showSuccess,
  warning: showWarning,
  error: showError,
  confirm: showConfirm,
  toast: showToast,
  apiError: showApiError,
};
