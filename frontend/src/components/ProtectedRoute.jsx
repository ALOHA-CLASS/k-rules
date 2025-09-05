import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  console.log('🛡️ ProtectedRoute 체크:', { user, loading, adminOnly });

  if (loading) {
    console.log('⏳ 로딩 중...');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    console.log('❌ 사용자 없음, 로그인 페이지로 리다이렉트');
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'ADMIN') {
    console.log('❌ 관리자 권한 없음, 홈으로 리다이렉트');
    return <Navigate to="/" replace />;
  }

  console.log('✅ 접근 허용');
  return children;
};

export default ProtectedRoute;
