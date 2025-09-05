import { createContext, useContext, useState, useEffect } from 'react';
import { getUser, getToken, isAuthenticated } from '../utils/auth';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      console.log('🔍 Auth 초기화 시작');
      
      const token = getToken();
      const savedUser = getUser();
      
      console.log(' 토큰:', token ? '존재함' : '없음');
      console.log('👤 사용자:', savedUser);
      
      if (token && savedUser) {
        console.log('✅ 인증 정보 복원 중...');
        setUser(savedUser);
        console.log('✅ 사용자 상태 설정 완료');
      } else {
        console.log('❌ 인증 정보 없음');
        setUser(null);
      }
      
      setLoading(false);
      console.log('🏁 Auth 초기화 완료');
    };

    initializeAuth();
  }, []);

  const login = async (credentials) => {
    try {
      console.log('🔐 로그인 시도...');
      const { user, token } = await authService.login(credentials);
      console.log('✅ 로그인 성공, 사용자 상태 설정:', user);
      setUser(user);
      return user;
    } catch (error) {
      console.error('❌ 로그인 실패:', error);
      throw error;
    }
  };

  const logout = () => {
    console.log('🚪 로그아웃 중...');
    authService.logout();
    setUser(null);
    console.log('✅ 로그아웃 완료');
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
