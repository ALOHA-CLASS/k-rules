import api from '../utils/api';

export const memberService = {
  getMe: () => api.get('/me').then(r => r.data),
  updateProfile: (data) => api.put('/me/profile', data).then(r => r.data),
  requestPhoneCode: (phone) => api.post('/me/phone/request', { phone }).then(r => r.data),
  verifyPhoneCode: (phone, code) => api.post('/me/phone/verify', { phone, code }).then(r => r.data),
  unlinkSocial: (provider) => api.delete(`/me/social/${provider}`).then(r => r.data),
};

// 백엔드 base URL (api 인스턴스 baseURL 과 동일) 에서 /api 접미를 떼어낸 호스트
export const getBackendBaseUrl = () => {
  const base = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
  return base.replace(/\/api\/?$/, '');
};

// 소셜 로그인: 백엔드 /oauth2/authorization/{provider} 로 이동
export const startSocialLogin = (provider) => {
  const host = getBackendBaseUrl();
  window.location.href = `${host}/api/oauth2/authorization/${provider}`;
};

// 기존 로그인 상태에서 소셜 연동 시작: 서버 세션에 링크 플래그를 먼저 기록 후 authorize 이동
export const startSocialLink = async (provider) => {
  const host = getBackendBaseUrl();
  await api.post(`/me/social/link-init/${provider}`, {}, { withCredentials: true });
  window.location.href = `${host}/api/oauth2/authorization/${provider}`;
};
