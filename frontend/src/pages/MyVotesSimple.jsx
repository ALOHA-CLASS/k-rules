import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

const MyVotesSimple = () => {
  const { user } = useAuth();
  
  console.log('🗳️ MyVotesSimple 렌더링 시작, 사용자:', user);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">내 투표</h1>
          <p className="text-gray-600">
            안녕하세요, {user?.username}님. 참여하신 투표 기록입니다.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">테스트 페이지</h2>
          <p className="text-gray-600 mb-4">
            이 페이지가 정상적으로 표시되면 라우팅과 컴포넌트 로딩은 정상입니다.
          </p>
          
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-blue-900">사용자 정보</h3>
              <p className="text-blue-700">
                사용자명: {user?.username || '없음'}<br/>
                이메일: {user?.email || '없음'}<br/>
                역할: {user?.role || '없음'}
              </p>
            </div>
            
            <div className="flex space-x-4">
              <Link 
                to="/votes" 
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                투표 목록으로
              </Link>
              <Link 
                to="/" 
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                홈으로
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyVotesSimple;
