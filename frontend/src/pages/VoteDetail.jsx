import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { voteService } from '../services/voteService';
import { useAuth } from '../hooks/useAuth.jsx';

const VoteDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [vote, setVote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [error, setError] = useState('');
  const [selectedOption, setSelectedOption] = useState('');
  const [hasVoted, setHasVoted] = useState(false);
  const [userSelectedOptionId, setUserSelectedOptionId] = useState(null);
  const [isReVoting, setIsReVoting] = useState(false);

  useEffect(() => {
    const fetchVote = async () => {
      try {
        let voteData;
        if (isAuthenticated) {
          voteData = await voteService.getVoteWithUserInfo(id);
        } else {
          voteData = await voteService.getVoteById(id);
        }
        setVote(voteData);
        if (voteData.hasUserVoted) {
          setHasVoted(true);
          setUserSelectedOptionId(voteData.userSelectedOptionId ?? null);
          setSelectedOption(
            voteData.userSelectedOptionId != null ? String(voteData.userSelectedOptionId) : ''
          );
        }
      } catch (err) {
        setError('투표 정보를 불러올 수 없습니다.');
        console.error('Vote fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchVote();
  }, [id, isAuthenticated]);

  const handleVote = async () => {
    if (!selectedOption) {
      setError('투표할 옵션을 선택해주세요.');
      return;
    }

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setVoting(true);
    setError('');

    try {
      if (isReVoting) {
        await voteService.changeVote(id, parseInt(selectedOption));
      } else {
        await voteService.participateInVote(id, parseInt(selectedOption));
      }

      const updatedVote = await voteService.getVoteWithUserInfo(id);
      setVote(updatedVote);
      setHasVoted(true);
      setUserSelectedOptionId(updatedVote.userSelectedOptionId ?? null);
      setSelectedOption(
        updatedVote.userSelectedOptionId != null ? String(updatedVote.userSelectedOptionId) : ''
      );
      setIsReVoting(false);

      setError(isReVoting ? '투표가 변경되었습니다!' : '투표가 완료되었습니다!');
      setTimeout(() => setError(''), 3000);
    } catch (err) {
      setError(err.message);
      console.error('Vote error:', err);
    } finally {
      setVoting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getProgressPercentage = (optionVotes, totalVotes) => {
    return totalVotes > 0 ? (optionVotes / totalVotes) * 100 : 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!vote) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">투표를 찾을 수 없습니다</h2>
          <button
            onClick={() => navigate('/votes')}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
          >
            투표 목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 헤더 */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/votes')}
            className="text-blue-500 hover:text-blue-600 mb-4 transition-colors"
          >
            ← 투표 목록으로 돌아가기
          </button>
        </div>

        {/* 투표 정보 카드 */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-6">
          <div className="p-8">
            {/* 상태 배지 */}
            <div className="flex justify-between items-start mb-6">
              <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                vote.isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {vote.isActive ? '진행중' : '종료'}
              </span>
              <div className="text-right">
                <p className="text-gray-600 text-sm">총 투표 수</p>
                <p className="text-2xl font-bold text-blue-600">{vote.totalVotes}표</p>
              </div>
            </div>

            {/* 제목 및 설명 */}
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {vote.title}
            </h1>
            <p className="text-gray-600 text-lg mb-6 leading-relaxed">
              {vote.description}
            </p>

            {/* 날짜 정보 */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 font-medium">시작일</p>
                  <p className="text-gray-900">{formatDate(vote.startDate)}</p>
                </div>
                <div>
                  <p className="text-gray-600 font-medium">종료일</p>
                  <p className="text-gray-900">{formatDate(vote.endDate)}</p>
                </div>
                <div>
                  <p className="text-gray-600 font-medium">작성자</p>
                  <p className="text-gray-900">{vote.createdBy?.username || '관리자'}</p>
                </div>
              </div>
            </div>

            {/* 에러/성공 메시지 */}
            {error && (
              <div className={`mb-6 p-4 rounded-lg ${
                error.includes('완료') 
                  ? 'bg-green-50 border border-green-200 text-green-600'
                  : 'bg-red-50 border border-red-200 text-red-600'
              }`}>
                {error}
              </div>
            )}

            {/* 투표 옵션 */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                투표 옵션
              </h2>
              
              {vote.options.map((option) => {
                const percentage = getProgressPercentage(option.voteCount, vote.totalVotes);
                const isSelected = selectedOption === option.id.toString();
                const isPreviousChoice =
                  userSelectedOptionId != null && option.id === userSelectedOptionId;
                const editable = vote.isActive && (!hasVoted || isReVoting);

                return (
                  <div
                    key={option.id}
                    className={`border rounded-lg p-4 transition-all ${
                      editable
                        ? isSelected
                          ? 'border-blue-500 bg-blue-50 cursor-pointer'
                          : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer'
                        : isPreviousChoice
                          ? 'border-blue-500 bg-blue-50'
                          : 'bg-gray-50 border-gray-200'
                    }`}
                    onClick={() => {
                      if (editable) {
                        setSelectedOption(isSelected ? '' : option.id.toString());
                      }
                    }}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center">
                        {editable && (
                          <input
                            type="radio"
                            name="voteOption"
                            value={option.id}
                            checked={isSelected}
                            onChange={() => setSelectedOption(option.id.toString())}
                            className="mr-3 h-4 w-4 text-blue-600"
                          />
                        )}
                        <span className="text-lg font-medium text-gray-900">
                          {option.optionText}
                        </span>
                        {isPreviousChoice && !editable && (
                          <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
                            내 선택
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-bold text-gray-900">
                          {option.voteCount}표
                        </span>
                        <span className="text-sm text-gray-600 ml-2">
                          ({percentage.toFixed(1)}%)
                        </span>
                      </div>
                    </div>

                    {/* 진행률 바 */}
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 투표 버튼 */}
            {vote.isActive && (!hasVoted || isReVoting) && (
              <div className="mt-8 text-center">
                {isAuthenticated ? (
                  <div className="flex justify-center gap-3">
                    {isReVoting && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsReVoting(false);
                          setSelectedOption(
                            userSelectedOptionId != null ? String(userSelectedOptionId) : ''
                          );
                          setError('');
                        }}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-lg text-lg transition-colors"
                      >
                        취소
                      </button>
                    )}
                    <button
                      onClick={handleVote}
                      disabled={
                        voting ||
                        !selectedOption ||
                        (isReVoting && selectedOption === String(userSelectedOptionId))
                      }
                      className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors"
                    >
                      {voting ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                          처리 중...
                        </div>
                      ) : isReVoting ? (
                        '변경 저장'
                      ) : (
                        '투표하기'
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-gray-600 mb-4">투표하려면 로그인이 필요합니다</p>
                    <button
                      onClick={() => navigate('/login')}
                      className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors"
                    >
                      로그인하기
                    </button>
                  </div>
                )}
              </div>
            )}

            {hasVoted && !isReVoting && vote.isActive && (
              <div className="mt-8 text-center space-y-3">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-blue-800 font-medium">이 투표에 참여하셨습니다. 선택을 변경하려면 다시 투표하기를 눌러주세요.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsReVoting(true);
                    setError('');
                  }}
                  className="bg-white hover:bg-blue-50 text-blue-600 font-bold py-3 px-8 rounded-lg text-lg border-2 border-blue-500 transition-colors"
                >
                  다시 투표하기
                </button>
              </div>
            )}

            {!vote.isActive && (
              <div className="mt-8 text-center">
                <div className="bg-gray-100 border border-gray-300 rounded-lg p-4">
                  <p className="text-gray-800 font-medium">이 투표는 종료되었습니다.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoteDetail;
