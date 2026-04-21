import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAuth } from '../api';

export default function AdminLogin() {
  const [username, setU] = useState('admin');
  const [password, setP] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminAuth.login(username, password);
      nav('/');
    } catch (err) {
      setError(err.response?.data?.message || err.message || '로그인 실패');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-neutral-900 text-white grid place-items-center mx-auto mb-4 font-serif text-xl">국</div>
          <h1 className="text-3xl font-serif">관리자 콘솔</h1>
          <p className="text-neutral-500 text-sm mt-1">국룰.com 운영 페이지</p>
        </div>
        <form onSubmit={submit} className="card p-8 space-y-4">
          <div>
            <label className="block text-xs text-neutral-500 mb-1.5">아이디</label>
            <input className="input" value={username} onChange={(e) => setU(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1.5">비밀번호</label>
            <input className="input" type="password" value={password} onChange={(e) => setP(e.target.value)} />
          </div>
          {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-xl">{error}</p>}
          <button className="btn-primary w-full h-11" disabled={loading}>
            {loading ? '확인 중...' : '로그인'}
          </button>
        </form>
      </div>
    </div>
  );
}
