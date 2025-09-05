import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { voteService } from '../services/voteService';
import { useAuth } from '../hooks/useAuth.jsx';

const Home = () => {
  const [recentVotes, setRecentVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchRecentVotes = async () => {
      try {
        console.log('투표 목록 요청 시작...');
        const votes = await voteService.getActiveVotes();
        console.log('투표 목록 응답:', votes);
        // 최근 3개만 표시
        setRecentVotes(votes.slice(0, 3));
      } catch (err) {
        console.error('투표 목록 에러:', err);
        setError('투표 목록을 불러오는데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchRecentVotes();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* 히어로 섹션 */}
      <div className="relative py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              국룰.com
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            모두가 참여하는 온라인 투표 플랫폼에서 의견을 나누고 결정을 내려보세요.
            투명하고 공정한 투표 시스템으로 민주적 의사결정을 경험하세요.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/votes"
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 px-8 rounded-lg text-lg transition-colors transform hover:scale-105"
            >
              투표 참여하기
            </Link>
            {!isAuthenticated && (
              <Link
                to="/register"
                className="bg-white hover:bg-gray-50 text-blue-500 font-bold py-4 px-8 rounded-lg text-lg border-2 border-blue-500 transition-colors transform hover:scale-105"
              >
                회원가입
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* 기능 소개 섹션 */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            주요 기능
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">🗳️</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">실시간 투표</h3>
              <p className="text-gray-600">
                실시간으로 진행되는 투표에 참여하고 즉시 결과를 확인하세요.
              </p>
            </div>
            
            <div className="text-center p-6 rounded-xl bg-purple-50 hover:bg-purple-100 transition-colors">
              <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">📊</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">투명한 결과</h3>
              <p className="text-gray-600">
                모든 투표 결과는 투명하게 공개되며 실시간으로 업데이트됩니다.
              </p>
            </div>
            
            <div className="text-center p-6 rounded-xl bg-green-50 hover:bg-green-100 transition-colors">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">🔒</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">안전한 투표</h3>
              <p className="text-gray-600">
                보안이 강화된 시스템으로 공정하고 안전한 투표를 보장합니다.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 최근 투표 섹션 */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">
              최근 투표
            </h2>
            <Link
              to="/votes"
              className="text-blue-500 hover:text-blue-600 font-medium transition-colors"
            >
              모든 투표 보기 →
            </Link>
          </div>
          
          {error ? (
            <div className="text-center py-8">
              <p className="text-red-500">{error}</p>
            </div>
          ) : recentVotes.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {recentVotes.map((vote) => (
                <div key={vote.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {vote.title}
                  </h3>
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {vote.description}
                  </p>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm text-gray-500">
                      총 {vote.totalVotes}표
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      vote.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {vote.isActive ? '진행중' : '종료'}
                    </span>
                  </div>
                  <Link
                    to={`/votes/${vote.id}`}
                    className="block w-full text-center bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors"
                  >
                    투표 참여
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">현재 진행중인 투표가 없습니다.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
