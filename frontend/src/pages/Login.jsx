import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { startSocialLogin } from '../services/memberService';

const SocialButton = ({ provider, label, bg, fg, onClick }) => (
  <button
    onClick={onClick}
    className="w-full h-11 rounded-full font-medium text-sm flex items-center justify-center gap-2 transition-transform active:scale-[0.98] border"
    style={{ background: bg, color: fg, borderColor: bg === '#ffffff' ? '#e5e7eb' : bg }}
  >
    <span className="text-base">{label}</span>
  </button>
);

const Login = () => {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(formData);
      navigate('/');
    } catch (err) {
      setError(err.message || '로그인 실패');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid place-items-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-serif mb-2">다시 만나서 반가워요</h1>
          <p className="text-neutral-500">국룰.com 에 로그인하세요</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-neutral-500 mb-1.5">아이디</label>
              <input className="input" name="username" value={formData.username} onChange={handleChange} required autoComplete="username" />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-500 mb-1.5">비밀번호</label>
              <input className="input" name="password" type="password" value={formData.password} onChange={handleChange} required autoComplete="current-password" />
            </div>
            {error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                {error}
              </div>
            )}
            <button type="submit" className="btn-primary w-full h-11" disabled={loading}>
              {loading ? '로그인 중...' : '로그인'}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-neutral-400">
            <div className="flex-1 h-px bg-neutral-200" />
            <span>또는 소셜 계정으로</span>
            <div className="flex-1 h-px bg-neutral-200" />
          </div>

          <div className="space-y-2.5">
            <SocialButton provider="kakao"  label="카카오로 계속하기" bg="#FEE500" fg="#191919" onClick={() => startSocialLogin('kakao')} />
            <SocialButton provider="naver"  label="네이버로 계속하기" bg="#03C75A" fg="#ffffff" onClick={() => startSocialLogin('naver')} />
            <SocialButton provider="google" label="Google 로 계속하기" bg="#ffffff" fg="#1f1f1f" onClick={() => startSocialLogin('google')} />
          </div>
        </div>

        <p className="text-center text-sm text-neutral-500 mt-6">
          아직 계정이 없으신가요?{' '}
          <Link to="/signup" className="text-neutral-900 font-medium underline underline-offset-4">
            회원가입
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
