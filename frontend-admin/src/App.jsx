import { Link, NavLink, Outlet, useNavigate, Navigate } from 'react-router-dom';
import { Routes, Route } from 'react-router-dom';
import { adminAuth } from './api';
import AdminLogin from './pages/AdminLogin.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Votes from './pages/Votes.jsx';
import VoteForm from './pages/VoteForm.jsx';
import Users from './pages/Users.jsx';

function Shell() {
  const nav = useNavigate();
  const user = adminAuth.user();

  const handleLogout = () => {
    adminAuth.logout();
    nav('/login');
  };

  const linkCls = ({ isActive }) =>
    `px-3 py-2 rounded-xl text-sm transition-colors ${
      isActive ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'
    }`;

  return (
    <div className="min-h-screen grid grid-cols-[240px_1fr]">
      <aside className="border-r border-neutral-200 bg-white p-4 space-y-6">
        <Link to="/" className="flex items-center gap-2 px-2 py-1">
          <span className="w-8 h-8 rounded-lg bg-neutral-900 text-white grid place-items-center font-serif">국</span>
          <div>
            <p className="font-serif text-base leading-none">국룰</p>
            <p className="text-xs text-neutral-500">Admin Console</p>
          </div>
        </Link>
        <nav className="flex flex-col gap-1">
          <NavLink to="/" end className={linkCls}>대시보드</NavLink>
          <NavLink to="/votes"   className={linkCls}>투표 관리</NavLink>
          <NavLink to="/users"   className={linkCls}>사용자 관리</NavLink>
        </nav>
        <div className="pt-4 border-t border-neutral-200 text-sm">
          <p className="text-neutral-500 mb-2">로그인: <span className="font-medium text-neutral-900">{user?.username}</span></p>
          <button className="btn-ghost w-full" onClick={handleLogout}>로그아웃</button>
        </div>
      </aside>
      <main className="p-8">
        <Outlet />
      </main>
    </div>
  );
}

const Guard = ({ children }) =>
  adminAuth.isAuthed() ? children : <Navigate to="/login" replace />;

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AdminLogin />} />
      <Route element={<Guard><Shell /></Guard>}>
        <Route path="/"             element={<Dashboard />} />
        <Route path="/votes"        element={<Votes />} />
        <Route path="/votes/new"    element={<VoteForm />} />
        <Route path="/votes/:id"    element={<VoteForm />} />
        <Route path="/users"        element={<Users />} />
      </Route>
    </Routes>
  );
}
