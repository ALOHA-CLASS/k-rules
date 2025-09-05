import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { voteService } from '../services/voteService';

const VoteList = () => {
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'ended'

  useEffect(() => {
    const fetchVotes = async () => {
      try {
        const data = await voteService.getActiveVotes();
        setVotes(data);
      } catch (err) {
        setError('투표 목록을 불러오는데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchVotes();
  }, []);

  const filteredVotes = votes.filter(vote => {
    if (filter === 'active') return vote.isActive;
    if (filter === 'ended') return !vote.isActive;
    return true;
  });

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
          <h1 className="text-3xl font-bold text-gray-900 mb-4">투표 목록</h1>
          <p className="text-gray-600">
            진행 중인 투표에 참여하거나 종료된 투표의 결과를 확인하세요.
          </p>
        </div>

        {/* 필터 */}
        <div className="mb-6">
          <div className="flex space-x-4">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              전체 ({votes.length})
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'active'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              진행중 ({votes.filter(v => v.isActive).length})
            </button>
            <button
              onClick={() => setFilter('ended')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'ended'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              종료 ({votes.filter(v => !v.isActive).length})
            </button>
          </div>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* 투표 목록 */}
        {filteredVotes.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVotes.map((vote) => (
              <div key={vote.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow">
                <div className="p-6">
                  {/* 상태 배지 */}
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      vote.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {vote.isActive ? '진행중' : '종료'}
                    </span>
                    <span className="text-sm text-gray-500">
                      {vote.totalVotes}표
                    </span>
                  </div>

                  {/* 제목 */}
                  <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-2">
                    {vote.title}
                  </h3>

                  {/* 설명 */}
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {vote.description}
                  </p>

                  {/* 날짜 정보 */}
                  <div className="text-sm text-gray-500 mb-4">
                    <p>시작: {formatDate(vote.startDate)}</p>
                    <p>종료: {formatDate(vote.endDate)}</p>
                  </div>

                  {/* 옵션 미리보기 */}
                  <div className="mb-4">
                    <p className="text-sm text-gray-500 mb-2">투표 옵션:</p>
                    <div className="space-y-1">
                      {vote.options.slice(0, 2).map((option) => (
                        <div key={option.id} className="flex justify-between items-center text-sm">
                          <span className="text-gray-700">{option.optionText}</span>
                          <span className="text-gray-500">{option.voteCount}표</span>
                        </div>
                      ))}
                      {vote.options.length > 2 && (
                        <p className="text-sm text-gray-400">
                          +{vote.options.length - 2}개 옵션 더
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 작성자 */}
                  <p className="text-sm text-gray-500 mb-4">
                    작성자: {vote.createdBy?.username || '관리자'}
                  </p>

                  {/* 액션 버튼 */}
                  <Link
                    to={`/votes/${vote.id}`}
                    className={`block w-full text-center py-2 px-4 rounded-lg font-medium transition-colors ${
                      vote.isActive
                        ? 'bg-blue-500 hover:bg-blue-600 text-white'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {vote.isActive ? '투표 참여' : '결과 보기'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl text-gray-400">🗳️</span>
            </div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">
              {filter === 'active' && '진행중인 투표가 없습니다'}
              {filter === 'ended' && '종료된 투표가 없습니다'}
              {filter === 'all' && '등록된 투표가 없습니다'}
            </h3>
            <p className="text-gray-500">
              새로운 투표가 등록될 때까지 기다려주세요.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoteList;
