import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { voteService } from '../services/voteService';
import { useAuth } from '../hooks/useAuth.jsx';
import CreateVote from '../components/admin/CreateVote.jsx';
import EditVote from '../components/admin/EditVote.jsx';
import UserManagement from '../components/admin/UserManagement.jsx';
import { showConfirm, showApiError, showToast } from '../utils/alert';

const AdminDashboard = () => {
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalVotes: 0,
    activeVotes: 0,
    endedVotes: 0,
    totalParticipations: 0
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showUserManagement, setShowUserManagement] = useState(false);
  const [editingVoteId, setEditingVoteId] = useState(null);
  const { user } = useAuth();

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const allVotes = await voteService.getAllVotes();
      setVotes(allVotes);
      
      // 통계 계산
      const activeVotes = allVotes.filter(vote => vote.isActive).length;
      const endedVotes = allVotes.filter(vote => !vote.isActive).length;
      const totalParticipations = allVotes.reduce((sum, vote) => sum + vote.totalVotes, 0);
      
      setStats({
        totalVotes: allVotes.length,
        activeVotes,
        endedVotes,
        totalParticipations
      });
    } catch (err) {
      setError('관리자 데이터를 불러오는데 실패했습니다.');
      console.error('Admin data error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleDeleteVote = async (voteId) => {
    const ok = await showConfirm('정말로 이 투표를 삭제하시겠습니까?', { confirmText: '삭제', danger: true });
    if (!ok) return;

    try {
      await voteService.deleteVote(voteId);
      setVotes(votes.filter(vote => vote.id !== voteId));
      const updatedVotes = votes.filter(vote => vote.id !== voteId);
      updateStats(updatedVotes);
      showToast('삭제되었습니다.');
    } catch (err) {
      showApiError(err, '투표 삭제에 실패했습니다.');
      console.error('Delete vote error:', err);
    }
  };

  const updateStats = (voteList) => {
    const activeVotes = voteList.filter(vote => vote.isActive).length;
    const endedVotes = voteList.filter(vote => !vote.isActive).length;
    const totalParticipations = voteList.reduce((sum, vote) => sum + vote.totalVotes, 0);
    
    setStats({
      totalVotes: voteList.length,
      activeVotes,
      endedVotes,
      totalParticipations
    });
  };

  const handleVoteCreated = () => {
    fetchAdminData(); // 데이터 새로고침
  };

  const handleVoteUpdated = () => {
    fetchAdminData(); // 데이터 새로고침
  };

  const handleEditVote = (voteId) => {
    setEditingVoteId(voteId);
    setShowEditModal(true);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">관리자 대시보드</h1>
          <p className="text-gray-600">
            안녕하세요, {user?.username}님. 투표 시스템을 관리하세요.
          </p>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* 통계 카드 */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">총 투표</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalVotes}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🟢</span>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">진행중</p>
                <p className="text-2xl font-bold text-green-600">{stats.activeVotes}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">⚫</span>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">종료</p>
                <p className="text-2xl font-bold text-gray-600">{stats.endedVotes}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">👥</span>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">총 참여</p>
                <p className="text-2xl font-bold text-purple-600">{stats.totalParticipations}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="mb-8 flex flex-wrap gap-4">
          <button 
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
          >
            새 투표 만들기
          </button>
          <button 
            onClick={() => setShowUserManagement(true)}
            className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
          >
            사용자 관리
          </button>
          <Link 
            to="/votes"
            className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
          >
            투표 목록 보기
          </Link>
        </div>

        {/* 투표 목록 */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">모든 투표</h2>
          </div>
          
          {votes.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      제목
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      상태
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      참여자
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      종료일
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      액션
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {votes.map((vote) => (
                    <tr key={vote.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900 line-clamp-1">
                            {vote.title}
                          </div>
                          <div className="text-sm text-gray-500 line-clamp-1">
                            {vote.description}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          vote.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {vote.isActive ? '진행중' : '종료'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {vote.totalVotes}명
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(vote.endDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <Link
                          to={`/votes/${vote.id}`}
                          className="text-blue-600 hover:text-blue-900 transition-colors"
                        >
                          보기
                        </Link>
                        <button 
                          onClick={() => handleEditVote(vote.id)}
                          className="text-green-600 hover:text-green-900 transition-colors"
                        >
                          수정
                        </button>
                        <button
                          onClick={() => handleDeleteVote(vote.id)}
                          className="text-red-600 hover:text-red-900 transition-colors"
                        >
                          삭제
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl text-gray-400">📊</span>
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">
                아직 생성된 투표가 없습니다
              </h3>
              <p className="text-gray-500 mb-6">
                첫 번째 투표를 만들어보세요!
              </p>
              <button 
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                새 투표 만들기
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 모달들 */}
      <CreateVote 
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onVoteCreated={handleVoteCreated}
      />
      
      <EditVote 
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingVoteId(null);
        }}
        voteId={editingVoteId}
        onVoteUpdated={handleVoteUpdated}
      />
      
      <UserManagement 
        isOpen={showUserManagement}
        onClose={() => setShowUserManagement(false)}
      />
    </div>
  );
};

export default AdminDashboard;
