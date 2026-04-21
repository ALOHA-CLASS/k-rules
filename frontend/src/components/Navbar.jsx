import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

const NavLink = ({ to, children, active }) => (
  <Link
    to={to}
    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
      active
        ? 'bg-neutral-900 text-white'
        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
    }`}
  >
    {children}
  </Link>
);

const Navbar = () => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (p) => location.pathname === p;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-[var(--color-paper)]/80 border-b border-neutral-200">
      <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-neutral-900 text-white grid place-items-center text-sm font-serif">국</span>
          <span className="font-serif text-lg tracking-tight">국룰</span>
          <span className="text-xs text-neutral-400">.com</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          <NavLink to="/" active={isActive('/')}>홈</NavLink>
          <NavLink to="/votes" active={isActive('/votes')}>투표</NavLink>
          {isAuthenticated && <NavLink to="/my-votes" active={isActive('/my-votes')}>내 투표</NavLink>}
          {isAuthenticated && <NavLink to="/mypage" active={isActive('/mypage')}>마이페이지</NavLink>}
          {isAdmin && <NavLink to="/admin" active={isActive('/admin')}>관리자</NavLink>}
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <span className="hidden sm:block text-sm text-neutral-600">
                <span className="font-medium text-neutral-900">{user?.nickname || user?.username}</span>
              </span>
              <button onClick={handleLogout} className="btn-ghost">로그아웃</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">로그인</Link>
              <Link to="/signup" className="btn-primary">시작하기</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
