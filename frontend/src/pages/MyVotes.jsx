import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { voteService } from '../services/voteService';
import { useAuth } from '../hooks/useAuth.jsx';

const MyVotes = () => {
  const [voteHistory, setVoteHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    const fetchVoteHistory = async () => {
      try {
        const history = await voteService.getUserVoteHistory();
        setVoteHistory(Array.isArray(history) ? history : []);
      } catch (err) {
        console.error('투표 기록 오류:', err);
        setError('투표 기록을 불러오는데 실패했습니다: ' + err.message);
        setVoteHistory([]);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchVoteHistory();
    } else {
      setLoading(false);
    }
  }, [user]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    console.log('⏳ MyVotes 로딩 중...');
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  console.log('🗳️ MyVotes 렌더링:', { user, voteHistory, error });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">내 투표 기록</h1>
          <p className="text-gray-600">
            {user?.username}님이 참여한 투표 목록입니다.
          </p>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* 투표 기록 목록 */}
        {voteHistory.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {voteHistory.map((vote, index) => {
              // 사용자가 선택한 옵션 찾기
              const selectedOption = vote.hasUserVoted && vote.userSelectedOptionId 
                ? vote.options.find(option => option.id === vote.userSelectedOptionId)
                : null;

              return (
                <div key={vote.id || index} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow">
                  <div className="p-6">
                    {/* 투표 상태 */}
                    <div className="flex justify-between items-start mb-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        vote.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {vote.isActive ? '진행중' : '종료'}
                      </span>
                      <span className="text-sm text-gray-500">
                        {vote.totalVotes || 0}표
                      </span>
                    </div>

                    {/* 투표 제목 */}
                    <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-2">
                      {vote.title || '제목 없음'}
                    </h3>

                    {/* 투표 설명 */}
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {vote.description || '설명 없음'}
                    </p>

                    {/* 내가 선택한 옵션 */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                      <p className="text-sm text-blue-600 font-medium mb-1">내가 선택한 옵션:</p>
                      <p className="text-blue-800 font-semibold">
                        {selectedOption ? selectedOption.optionText : '선택 정보 없음'}
                      </p>
                      {vote.userVotedAt && (
                        <p className="text-xs text-blue-500 mt-1">
                          투표일: {formatDate(vote.userVotedAt)}
                        </p>
                      )}
                    </div>

                    {/* 투표 기간 */}
                    <div className="text-sm text-gray-500 mb-4">
                      {vote.startDate && vote.endDate && (
                        <p>투표 기간: {formatDate(vote.startDate)} ~ {formatDate(vote.endDate)}</p>
                      )}
                    </div>

                    {/* 작성자 */}
                    <p className="text-sm text-gray-500 mb-4">
                      작성자: {vote.createdBy?.username || '관리자'}
                    </p>

                    {/* 상세 보기 버튼 */}
                    <Link
                      to={`/votes/${vote.id}`}
                      className="block w-full text-center bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                    >
                      결과 보기
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl text-gray-400">📊</span>
            </div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">
              아직 참여한 투표가 없습니다
            </h3>
            <p className="text-gray-500 mb-6">
              투표에 참여하여 의견을 표현해보세요!
            </p>
            <Link
              to="/votes"
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            >
              투표 목록 보기
            </Link>
          </div>
        )}

        {/* 통계 정보 (선택적) */}
        {voteHistory.length > 0 && (
          <div className="mt-12 bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">참여 통계</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {voteHistory.length}
                </div>
                <div className="text-gray-600">총 참여 투표</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {voteHistory.filter(vote => vote.isActive).length}
                </div>
                <div className="text-gray-600">진행중인 투표</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-600 mb-2">
                  {voteHistory.filter(vote => !vote.isActive).length}
                </div>
                <div className="text-gray-600">완료된 투표</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyVotes;
