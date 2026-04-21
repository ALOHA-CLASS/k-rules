import api from '../utils/api';

export const voteService = {
  // 모든 활성 투표 가져오기 (공개)
  getActiveVotes: async () => {
    try {
      const response = await api.get('/votes/public');
      return response.data;
    } catch (error) {
      throw new Error('투표 목록을 가져올 수 없습니다.');
    }
  },

  // 투표 상세 정보 가져오기 (공개)
  getVoteById: async (id) => {
    try {
      const response = await api.get(`/votes/public/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('투표 정보를 가져올 수 없습니다.');
    }
  },

  // 사용자 정보와 함께 투표 가져오기 (인증 필요)
  getVoteWithUserInfo: async (id) => {
    try {
      const response = await api.get(`/votes/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('투표 정보를 가져올 수 없습니다.');
    }
  },

  // 투표 참여
  participateInVote: async (id, voteOptionId) => {
    try {
      const response = await api.post(`/votes/${id}/participate`, { voteOptionId });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || '투표 참여에 실패했습니다.');
    }
  },

  // 재투표 (기존 선택 변경)
  changeVote: async (id, voteOptionId) => {
    try {
      const response = await api.put(`/votes/${id}/participate`, { voteOptionId });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || '재투표에 실패했습니다.');
    }
  },

  // 사용자 투표 기록 가져오기
  getUserVoteHistory: async () => {
    try {
      const response = await api.get('/votes/my-votes');
      return response.data;
    } catch (error) {
      throw new Error('투표 기록을 가져올 수 없습니다.');
    }
  },

  // 관리자 - 모든 투표 가져오기
  getAllVotes: async () => {
    try {
      const response = await api.get('/votes/admin/all');
      return response.data;
    } catch (error) {
      throw new Error('투표 목록을 가져올 수 없습니다.');
    }
  },

  // 관리자 - 투표 생성
  createVote: async (voteData) => {
    try {
      const response = await api.post('/votes/admin', voteData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || '투표 생성에 실패했습니다.');
    }
  },

  // 관리자 - 투표 수정
  updateVote: async (id, voteData) => {
    try {
      const response = await api.put(`/votes/admin/${id}`, voteData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || '투표 수정에 실패했습니다.');
    }
  },

  // 관리자 - 투표 삭제
  deleteVote: async (id) => {
    try {
      await api.delete(`/votes/admin/${id}`);
    } catch (error) {
      throw new Error(error.response?.data?.message || '투표 삭제에 실패했습니다.');
    }
  }
};
