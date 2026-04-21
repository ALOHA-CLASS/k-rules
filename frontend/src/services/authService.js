import api from '../utils/api';
import { setToken, setUser, removeToken, getToken, getUser } from '../utils/auth';

export const authService = {
  // 로그인
  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      const data = response.data;
      
      console.log('📊 로그인 응답 데이터:', data);
      
      // 백엔드 JwtResponse 구조에 맞춰 수정
      const token = data.token;
      const user = {
        username: data.username,
        email: data.email,
        role: data.role,
        nickname: data.nickname || data.username,
        name: data.name || data.nickname || data.username,
      };
      
      console.log('🔑 추출된 토큰:', token);
      console.log('👤 추출된 사용자:', user);
      
      setToken(token);
      setUser(user);
      
      console.log('💾 로컬스토리지 저장 완료');
      console.log('💾 저장 후 토큰 확인:', getToken());
      console.log('💾 저장 후 사용자 확인:', getUser());
      
      return { token, user };
    } catch (error) {
      console.error('Login error:', error);
      const data = error.response?.data;
      const msg =
        (data && typeof data === 'object' && (data.message || data.error))
        || (typeof data === 'string' ? data : null)
        || '로그인에 실패했습니다.';
      throw new Error(msg);
    }
  },

  // 회원가입
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      console.error('Register error:', error);
      const data = error.response?.data;
      const msg =
        (data && typeof data === 'object' && (data.message || data.error))
        || (typeof data === 'string' ? data : null)
        || '회원가입에 실패했습니다.';
      throw new Error(msg);
    }
  },

  // 로그아웃
  logout: () => {
    console.log('🧹 토큰 및 사용자 정보 제거');
    removeToken();
  },

  // 사용자 정보 가져오기
  getCurrentUser: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      throw new Error('사용자 정보를 가져올 수 없습니다.');
    }
  },

  // 관리자 - 모든 사용자 가져오기
  getAllUsers: async () => {
    try {
      const response = await api.get('/admin/users');
      return response.data;
    } catch (error) {
      throw new Error('사용자 목록을 가져올 수 없습니다.');
    }
  },

  // 관리자 - 사용자 권한 변경
  updateUserRole: async (userId, role) => {
    try {
      const response = await api.put(`/admin/users/${userId}/role`, { role });
      return response.data;
    } catch (error) {
      throw new Error('사용자 권한 변경에 실패했습니다.');
    }
  },

  // 관리자 - 사용자 차단/해제
  blockUser: async (userId, isBlocked) => {
    try {
      const response = await api.put(`/admin/users/${userId}/block`, { isBlocked });
      return response.data;
    } catch (error) {
      throw new Error('사용자 차단 상태 변경에 실패했습니다.');
    }
  },

  // 관리자 - 사용자 삭제
  deleteUser: async (userId) => {
    try {
      await api.delete(`/admin/users/${userId}`);
    } catch (error) {
      throw new Error('사용자 삭제에 실패했습니다.');
    }
  }
};
