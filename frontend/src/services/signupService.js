import api from '../utils/api';

/**
 * 회원가입 플로우용 서비스
 *  - 아이디/이메일 중복 확인
 *  - 전화번호 인증번호 발송 / 확인
 *  - 최종 회원가입 제출
 */
export const signupService = {
  checkUsername: (username) =>
    api.get('/auth/check-username', { params: { username } }).then(r => r.data.available),

  checkEmail: (email) =>
    api.get('/auth/check-email', { params: { email } }).then(r => r.data.available),

  requestPhoneCode: (phone) =>
    api.post('/auth/signup/phone/request', { phone }).then(r => r.data),

  verifyPhoneCode: (phone, code) =>
    api.post('/auth/signup/phone/verify', { phone, code }).then(r => r.data.phoneVerifyToken),

  register: (payload) =>
    api.post('/auth/register', payload).then(r => r.data),
};
