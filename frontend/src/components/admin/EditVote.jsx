import { useState, useEffect } from 'react';
import { voteService } from '../../services/voteService';

const EditVote = ({ isOpen, onClose, voteId, onVoteUpdated }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    options: [],
    allowMultiple: false,
    endDate: '',
    isActive: true
  });
  const [originalVote, setOriginalVote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && voteId) {
      fetchVoteData();
    }
  }, [isOpen, voteId]);

  const fetchVoteData = async () => {
    try {
      setLoading(true);
      const vote = await voteService.getVoteById(voteId);
      setOriginalVote(vote);
      
      // 옵션을 문자열 배열로 변환
      const optionTexts = vote.options?.map(opt => opt.text || opt.option || opt) || [];
      
      setFormData({
        title: vote.title || '',
        description: vote.description || '',
        options: optionTexts,
        allowMultiple: vote.allowMultiple || false,
        endDate: vote.endDate ? new Date(vote.endDate).toISOString().slice(0, 16) : '',
        isActive: vote.isActive !== undefined ? vote.isActive : true
      });
    } catch (err) {
      setError('투표 데이터를 불러오는데 실패했습니다.');
      console.error('Fetch vote error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const addOption = () => {
    setFormData(prev => ({
      ...prev,
      options: [...prev.options, '']
    }));
  };

  const removeOption = (index) => {
    if (formData.options.length > 2) {
      const newOptions = formData.options.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        options: newOptions
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('제목과 설명을 입력해주세요.');
      return;
    }

    const validOptions = formData.options.filter(option => option.trim());
    if (validOptions.length < 2) {
      setError('최소 2개의 선택지를 입력해주세요.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const voteData = {
        ...formData,
        options: validOptions,
        endDate: formData.endDate ? new Date(formData.endDate).toISOString() : null
      };
      
      await voteService.updateVote(voteId, voteData);
      onVoteUpdated();
      onClose();
    } catch (err) {
      setError(err.message || '투표 수정에 실패했습니다.');
      console.error('Update vote error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">투표 수정</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
            >
              ×
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          {loading && !formData.title ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 투표 정보 표시 */}
              {originalVote && (
                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <h3 className="font-medium text-gray-900 mb-2">현재 투표 상태</h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>총 참여자: {originalVote.totalVotes || 0}명</p>
                    <p>생성일: {new Date(originalVote.createdAt).toLocaleDateString()}</p>
                    <p>상태: {originalVote.isActive ? '활성' : '비활성'}</p>
                  </div>
                </div>
              )}

              {/* 제목 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  투표 제목 *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="투표 제목을 입력하세요"
                  required
                />
              </div>

              {/* 설명 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  투표 설명 *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="투표에 대한 설명을 입력하세요"
                  required
                />
              </div>

              {/* 선택지 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  선택지 *
                </label>
                <p className="text-xs text-yellow-600 mb-2">
                  ⚠️ 선택지 수정 시 기존 투표 결과에 영향을 줄 수 있습니다.
                </p>
                {formData.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2 mb-2">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={`선택지 ${index + 1}`}
                    />
                    {formData.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(index)}
                        className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                      >
                        삭제
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addOption}
                  className="mt-2 px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
                >
                  선택지 추가
                </button>
              </div>

              {/* 종료일 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  종료일 (선택사항)
                </label>
                <input
                  type="datetime-local"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* 설정 */}
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="allowMultiple"
                    checked={formData.allowMultiple}
                    onChange={handleChange}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">복수 선택 허용</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">활성 상태</span>
                </label>
              </div>

              {/* 버튼 */}
              <div className="flex justify-end space-x-4 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? '수정 중...' : '투표 수정'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditVote;
