import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { showConfirm, showToast, showApiError } from '../utils/alert';

export default function Votes() {
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/votes/admin/all');
      setVotes(data);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    const ok = await showConfirm('정말 삭제할까요? 관련 참여 내역도 함께 삭제됩니다.', { confirmText: '삭제', danger: true });
    if (!ok) return;
    try {
      await api.delete(`/votes/admin/${id}`);
      showToast('삭제되었습니다.');
      load();
    } catch (e) {
      showApiError(e, '삭제 실패');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif">투표 관리</h1>
          <p className="text-neutral-500 text-sm">투표를 생성하고 수정/삭제합니다</p>
        </div>
        <Link to="/votes/new" className="btn-primary">+ 새 투표</Link>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 text-neutral-500 text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-6 py-3">제목</th>
              <th className="text-left px-6 py-3">상태</th>
              <th className="text-left px-6 py-3">참여</th>
              <th className="text-left px-6 py-3">종료일</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} className="text-center py-10 text-neutral-400">불러오는 중...</td></tr>}
            {!loading && votes.length === 0 && <tr><td colSpan={5} className="text-center py-10 text-neutral-400">투표가 없습니다</td></tr>}
            {votes.map(v => (
              <tr key={v.id} className="border-t border-neutral-100 hover:bg-neutral-50/50">
                <td className="px-6 py-3 font-medium">{v.title}</td>
                <td className="px-6 py-3">
                  {v.isActive ? <span className="chip bg-green-50 text-green-700 border-green-200">진행중</span>
                              : <span className="chip">종료</span>}
                </td>
                <td className="px-6 py-3 text-neutral-600">{v.totalVotes ?? 0}명</td>
                <td className="px-6 py-3 text-neutral-500 text-xs">{v.endDate ? new Date(v.endDate).toLocaleDateString() : '-'}</td>
                <td className="px-6 py-3 text-right space-x-2">
                  <button className="btn-ghost" onClick={() => nav(`/votes/${v.id}`)}>수정</button>
                  <button className="btn-ghost text-red-600" onClick={() => remove(v.id)}>삭제</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
