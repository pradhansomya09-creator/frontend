// ============================================================
// DashboardLayout — Sidebar + Topbar + Outlet
// ============================================================
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Menu, Bell, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Map routes to page titles
const pageTitles = {
  '/dashboard':     '🌍 Dashboard',
  '/dustbins':      '🗺️ Dustbin Locator',
  '/dustbins/add':  '📍 Add Dustbin',
  '/waste':         '🔍 Waste Classifier',
  '/community':     '💬 Community',
  '/learning':      '📚 Learning Platform',
  '/leaderboard':   '🏆 Leaderboard',
  '/profile':       '👤 Profile',
};

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  const currentTitle = pageTitles[location.pathname] || 'PrithviLok';

  return (
    <div className="layout-container">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-content" style={{
        background: 'linear-gradient(160deg, #04091a 0%, #060d1f 30%, #040d1a 60%, #030912 100%)',
        minHeight: '100vh',
        position: 'relative',
      }}>
        {/* Tech grid overlay */}
        <div style={{
          position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
          backgroundImage: `
            linear-gradient(rgba(34,197,94,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34,197,94,0.025) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)',
        }} />
        {/* Ambient glow blobs */}
        <div style={{
          position: 'fixed', top: '15%', right: '8%', width: 420, height: 420,
          background: 'radial-gradient(ellipse, rgba(34,197,94,0.055) 0%, transparent 70%)',
          borderRadius: '50%', pointerEvents: 'none', zIndex: 0, filter: 'blur(40px)',
        }} />
        <div style={{
          position: 'fixed', bottom: '20%', left: '15%', width: 300, height: 300,
          background: 'radial-gradient(ellipse, rgba(6,182,212,0.045) 0%, transparent 70%)',
          borderRadius: '50%', pointerEvents: 'none', zIndex: 0, filter: 'blur(40px)',
        }} />
        {/* Top Bar */}
        <div className="topbar" style={{ borderBottom: '1px solid rgba(34,197,94,0.12)', background: 'rgba(6,11,24,0.92)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Mobile hamburger */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
                padding: 4,
                display: 'flex'
              }}
            >
              <Menu size={22} />
            </button>
            <span className="topbar-title">{currentTitle}</span>
          </div>

          <div className="topbar-actions">
            {/* Search placeholder */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'var(--color-surface2)',
              border: '1px solid var(--color-border)',
              borderRadius: 10, padding: '6px 14px',
              color: 'var(--color-muted)', fontSize: '0.8rem',
              minWidth: 180
            }}>
              <Search size={14} />
              <span>Search...</span>
            </div>

            {/* Notifications */}
            <button style={{
              position: 'relative',
              background: 'var(--color-surface2)',
              border: '1px solid var(--color-border)',
              borderRadius: 10, padding: 8,
              color: '#94a3b8', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s'
            }}>
              <Bell size={16} />
              {/* Notification dot */}
              <span style={{
                position: 'absolute', top: 5, right: 5,
                width: 6, height: 6, borderRadius: '50%',
                background: '#22c55e'
              }} />
            </button>

            {/* User avatar (desktop) */}
            {user && (
              <div style={{
                width: 34, height: 34, borderRadius: 10,
                background: 'linear-gradient(135deg, #22c55e, #10b981)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0
              }}>
                {user.name?.charAt(0)?.toUpperCase()}
              </div>
            )}
          </div>
        </div>

        {/* Page Content — Outlet */}
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
