import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth.jsx';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VoteList from './pages/VoteList';
import VoteDetail from './pages/VoteDetail';
import MyVotes from './pages/MyVotes';
import MyVotesSimple from './pages/MyVotesSimple';
import AdminDashboard from './pages/AdminDashboard';
import MyPage from './pages/MyPage';
import OAuth2Redirect from './pages/OAuth2Redirect';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/register" element={<Navigate to="/signup" replace />} />
            <Route path="/oauth2/redirect" element={<OAuth2Redirect />} />
            <Route path="/votes" element={<VoteList />} />
            <Route path="/votes/:id" element={<VoteDetail />} />
            <Route path="/my-votes" element={<ProtectedRoute><MyVotes /></ProtectedRoute>} />
            <Route path="/mypage" element={<ProtectedRoute><MyPage /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminDashboard /></ProtectedRoute>} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
