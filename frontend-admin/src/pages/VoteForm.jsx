import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';

export default function VoteForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const nav = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    options: ['', ''],
    endDate: '',
    allowMultiple: false,
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editing) return;
    api.get(`/votes/public/${id}`).then(({ data }) => {
      setForm({
        title: data.title || '',
        description: data.description || '',
        options: data.options?.map(o => o.text || o.optionText || '') || ['', ''],
        endDate: data.endDate ? new Date(data.endDate).toISOString().slice(0, 16) : '',
        allowMultiple: !!data.allowMultiple,
        isActive: data.isActive ?? true,
      });
    });
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const validOptions = form.options.map(o => o.trim()).filter(Boolean);
    if (!form.title.trim() || !form.description.trim() || validOptions.length < 2) {
      setError('제목/설명/2개 이상 선택지가 필요합니다.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        options: validOptions,
        endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
        allowMultiple: form.allowMultiple,
        isActive: form.isActive,
      };
      if (editing) await api.put(`/votes/admin/${id}`, payload);
      else         await api.post(`/votes/admin`, payload);
      nav('/votes');
    } catch (err) {
      setError(err.response?.data?.message || '저장 실패');
    } finally {
      setLoading(false);
    }
  };

  const setOpt = (i, v) => {
    const o = [...form.options]; o[i] = v;
    setForm({ ...form, options: o });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-serif">{editing ? '투표 수정' : '새 투표'}</h1>
        <p className="text-neutral-500 text-sm">투표 정보와 선택지를 입력하세요</p>
      </div>
      <form onSubmit={submit} className="card p-6 space-y-5">
        <div>
          <label className="block text-xs text-neutral-500 mb-1.5">제목</label>
          <input className="input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-neutral-500 mb-1.5">설명</label>
          <textarea className="input min-h-[100px]" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-neutral-500 mb-1.5">선택지</label>
          <div className="space-y-2">
            {form.options.map((opt, i) => (
              <div key={i} className="flex gap-2">
                <input className="input" value={opt} onChange={e => setOpt(i, e.target.value)} placeholder={`선택지 ${i + 1}`} />
                {form.options.length > 2 && (
                  <button type="button" className="btn-ghost text-red-600" onClick={() =>
                    setForm({ ...form, options: form.options.filter((_, j) => j !== i) })}>
                    삭제
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="btn-outline" onClick={() => setForm({ ...form, options: [...form.options, ''] })}>
              + 선택지 추가
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-neutral-500 mb-1.5">종료 일시</label>
            <input type="datetime-local" className="input" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <div className="flex items-end gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.allowMultiple} onChange={e => setForm({ ...form, allowMultiple: e.target.checked })} />
              복수 선택 허용
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} />
              활성 상태
            </label>
          </div>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-xl">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={() => nav('/votes')}>취소</button>
          <button className="btn-primary" disabled={loading}>{loading ? '저장 중...' : editing ? '수정' : '생성'}</button>
        </div>
      </form>
    </div>
  );
}
