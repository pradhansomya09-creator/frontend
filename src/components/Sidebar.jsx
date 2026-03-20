// ============================================================
// Sidebar — Main Navigation Component
// ============================================================
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, MapPin, PlusCircle, ScanLine, MessageCircle,
  BookOpen, Trophy, User, LogOut, LogIn, Leaf, Zap
} from 'lucide-react';
import EcoLevelBadge from './EcoLevelBadge';

const navItems = [
  { section: 'Overview' },
  { path: '/dashboard',          icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/leaderboard', icon: Trophy,        label: 'Leaderboard' },

  { section: 'Sustainability' },
  { path: '/dustbins',      icon: MapPin,       label: 'Dustbin Locator' },
  { path: '/dustbins/add',  icon: PlusCircle,   label: 'Add Dustbin',   auth: true },
  { path: '/waste',          icon: ScanLine,     label: 'Waste Classifier' },

  { section: 'Community' },
  { path: '/community', icon: MessageCircle, label: 'Community' },
  { path: '/learning',  icon: BookOpen,      label: 'Learning' },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
    onClose?.();
  };

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} style={{ background: 'linear-gradient(180deg, #080e1e 0%, #060b18 60%, #040810 100%)', borderRight: '1px solid rgba(34,197,94,0.10)' }}>
        {/* Logo */}
        <div className="sidebar-logo" style={{ borderBottom: '1px solid rgba(34,197,94,0.12)', background: 'rgba(34,197,94,0.04)' }}>
          <div className="sidebar-logo-icon" style={{ boxShadow: '0 0 20px rgba(34,197,94,0.4), 0 0 40px rgba(34,197,94,0.1)' }}>
            <Leaf size={20} />
          </div>
          <div>
            <div className="sidebar-logo-text gradient-text">PrithviLok</div>
            <div style={{ fontSize: '0.65rem', color: 'var(--color-muted)', marginTop: 1, letterSpacing: '0.08em' }}>
              SUSTAINABILITY PLATFORM
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map((item, idx) => {
            // Section header
            if (item.section) {
              return (
                <div key={`section-${idx}`} className="sidebar-section-title">
                  {item.section}
                </div>
              );
            }

            // Skip auth-only routes for non-logged users
            if (item.auth && !user) return null;

            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/dashboard'}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <Icon className="sidebar-link-icon" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="sidebar-user">
          {user ? (
            <>
              <NavLink
                to="/profile"
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
                style={{ flex: 1, marginBottom: 0 }}
              >
                <div className="sidebar-avatar">
                  {user.name?.charAt(0)?.toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f1f5f9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user.name}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    <EcoLevelBadge level={user.ecoLevel} showEmoji={false} />
                    <span style={{ fontSize: '0.7rem', color: '#facc15', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Zap size={10} /> {user.ecoScore || 0}
                    </span>
                  </div>
                </div>
              </NavLink>
              <button
                onClick={handleLogout}
                title="Logout"
                style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                  color: '#f87171',
                  borderRadius: 10,
                  padding: 8,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className="sidebar-link"
              onClick={onClose}
              style={{ flex: 1 }}
            >
              <LogIn className="sidebar-link-icon" />
              <span>Sign In</span>
            </NavLink>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
