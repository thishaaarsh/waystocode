import { NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../../stores/authStore';

const NAV_LINKS = [
  { to: '/tracker', label: '⚡ Practice' },
  { to: '/challenge', label: '🎲 Challenge' },
  { to: '/visualizer', label: '🔬 Visualizer' },
  { to: '/leaderboard', label: '🏆 Leaderboard' },
  { to: '/friends', label: '👥 Friends' },
  { to: '/resume', label: '📄 Resume' },
  { to: '/job-match', label: '🎯 Job Match' },
  { to: '/interview-prep', label: '🎓 Interview Prep' },
  { to: '/analytics', label: '📊 Analytics' },
];

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <span className="navbar-brand">WaysToCode__</span>

      <div className="navbar-links">
        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
      </div>

      <div className="navbar-right">
        {user && (
          <div className="user-points-badge">
            <span>⭐</span>
            <span>{user.points ?? 0} pts</span>
          </div>
        )}
        <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
