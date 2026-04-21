import { useEffect, useState } from 'react';
import api from '../api';
import { showConfirm, showToast, showApiError } from '../utils/alert';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const toggleRole = async (u) => {
    const next = u.role === 'ADMIN' ? 'USER' : 'ADMIN';
    const ok = await showConfirm(`${u.username} 의 권한을 ${next} 로 변경할까요?`);
    if (!ok) return;
    try {
      await api.put(`/admin/users/${u.id}/role`, { role: next });
      showToast('권한이 변경되었습니다.');
      load();
    } catch (e) { showApiError(e); }
  };
  const toggleBlock = async (u) => {
    try {
      await api.put(`/admin/users/${u.id}/block`, { blocked: !u.blocked });
      showToast(u.blocked ? '차단 해제되었습니다.' : '차단되었습니다.');
      load();
    } catch (e) { showApiError(e); }
  };
  const remove = async (u) => {
    const ok = await showConfirm(`${u.username} 계정을 삭제할까요? 되돌릴 수 없습니다.`, { confirmText: '삭제', danger: true });
    if (!ok) return;
    try {
      await api.delete(`/admin/users/${u.id}`);
      showToast('삭제되었습니다.');
      load();
    } catch (e) { showApiError(e); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif">사용자 관리</h1>
        <p className="text-neutral-500 text-sm">전체 가입자를 조회하고 권한/차단을 제어합니다</p>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 text-neutral-500 text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-6 py-3">아이디</th>
              <th className="text-left px-6 py-3">이메일</th>
              <th className="text-left px-6 py-3">가입경로</th>
              <th className="text-left px-6 py-3">본인인증</th>
              <th className="text-left px-6 py-3">권한</th>
              <th className="text-left px-6 py-3">상태</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={7} className="text-center py-10 text-neutral-400">불러오는 중...</td></tr>}
            {!loading && users.length === 0 && <tr><td colSpan={7} className="text-center py-10 text-neutral-400">사용자 없음</td></tr>}
            {users.map(u => (
              <tr key={u.id} className="border-t border-neutral-100 hover:bg-neutral-50/50">
                <td className="px-6 py-3 font-medium">{u.username}</td>
                <td className="px-6 py-3 text-neutral-600">{u.email}</td>
                <td className="px-6 py-3 text-neutral-500 text-xs">{u.provider || 'LOCAL'}</td>
                <td className="px-6 py-3">
                  {u.phoneVerified ? <span className="chip bg-green-50 text-green-700 border-green-200">완료</span>
                                   : <span className="chip">미인증</span>}
                </td>
                <td className="px-6 py-3">
                  {u.role === 'ADMIN' ? <span className="chip bg-blue-50 text-blue-700 border-blue-200">ADMIN</span>
                                      : <span className="chip">USER</span>}
                </td>
                <td className="px-6 py-3">
                  {u.blocked ? <span className="chip bg-red-50 text-red-700 border-red-200">차단</span>
                             : <span className="chip bg-green-50 text-green-700 border-green-200">활성</span>}
                </td>
                <td className="px-6 py-3 text-right space-x-1 whitespace-nowrap">
                  <button className="btn-ghost" onClick={() => toggleRole(u)}>권한변경</button>
                  <button className="btn-ghost" onClick={() => toggleBlock(u)}>{u.blocked ? '해제' : '차단'}</button>
                  <button className="btn-ghost text-red-600" onClick={() => remove(u)}>삭제</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
