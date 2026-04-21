import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { setToken, setUser } from '../utils/auth';
import { memberService } from '../services/memberService';
import { showError, showSuccess } from '../utils/alert';

/**
 * 백엔드 OAuth2LoginSuccessHandler 가 리다이렉트시키는 엔드포인트.
 * 쿼리 파라미터: token, username, role, (optional) linked, error
 */
export default function OAuth2Redirect() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get('token');
    const username = params.get('username');
    const role = params.get('role');
    const linked = params.get('linked');
    const error = params.get('error');

    if (error) {
      showError('소셜 로그인에 실패했습니다: ' + error).then(() => navigate('/login', { replace: true }));
      return;
    }

    if (linked) {
      // 기존 계정에 소셜 연동만 완료된 경우
      showSuccess(`${linked} 계정이 연동되었습니다.`).then(() => navigate('/mypage', { replace: true }));
      return;
    }

    if (token && username) {
      setToken(token);
      // 토큰 설정 후 /me 호출해 nickname/name/email 등을 세션에 저장
      memberService.getMe()
        .then((me) => {
          setUser({
            username: me.username || username,
            email: me.email || '',
            role: me.role || role || 'USER',
            nickname: me.nickname || me.username || username,
            name: me.name || me.nickname || me.username || username,
          });
        })
        .catch(() => {
          setUser({ username, role: role || 'USER', nickname: username, name: username });
        })
        .finally(() => {
          // 강제 새로고침으로 AuthContext 재초기화
          window.location.href = '/';
        });
      return;
    }

    navigate('/login', { replace: true });
  }, [params, navigate]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-neutral-800 mx-auto mb-4" />
        <p className="text-neutral-600">로그인 처리 중입니다...</p>
      </div>
    </div>
  );
}
