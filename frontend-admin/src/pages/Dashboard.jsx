import { useEffect, useState } from 'react';
import api from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data)).catch(() => setStats({}));
  }, []);

  const Stat = ({ label, value }) => (
    <div className="card p-6">
      <p className="text-xs text-neutral-500 uppercase tracking-wider">{label}</p>
      <p className="text-4xl font-serif mt-2">{value ?? '-'}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif">대시보드</h1>
        <p className="text-neutral-500 text-sm">서비스 현황을 한눈에 확인하세요</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Stat label="총 사용자"     value={stats?.totalUsers} />
        <Stat label="오늘 가입"     value={stats?.newUsersToday} />
        <Stat label="진행중 투표"   value={stats?.activeVotes} />
        <Stat label="총 투표 참여"  value={stats?.totalParticipations} />
      </div>
    </div>
  );
}
