// 사용자 관련 타입
export interface User {
  id: number;
  username: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

// 투표 옵션 타입
export interface VoteOption {
  id: number;
  optionText: string;
  voteCount: number;
}

// 투표 타입
export interface Vote {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  options: VoteOption[];
  createdBy: User;
  totalVotes: number;
}

// 투표 생성/수정용 타입
export interface CreateVoteData {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  options: string[];
}

// 로그인/회원가입 타입
export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// API 응답 타입
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// 투표 참여 타입
export interface VoteParticipation {
  id: number;
  vote: Vote;
  selectedOption: VoteOption;
  participatedAt: string;
}

// 투표 요청 타입
export interface VoteRequest {
  voteOptionId: number;
}
