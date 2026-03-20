// ============================================================
// App — Router with Sidebar-based Dashboard Layout
// ============================================================
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyOTP from './pages/VerifyOTP';
import DustbinLocator from './pages/DustbinLocator';
import AddDustbin from './pages/AddDustbin';
import WasteClassification from './pages/WasteClassification';
import Community from './pages/Community';
import Learning from './pages/Learning';
import Profile from './pages/Profile';
import Leaderboard from './pages/Leaderboard';

// Leaflet CSS
import 'leaflet/dist/leaflet.css';

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#131b2e',
                color: '#f1f5f9',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                fontSize: '0.875rem',
              },
              success: { iconTheme: { primary: '#22c55e', secondary: '#000' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />

          <Routes>
            {/* Public Landing Page */}
            <Route path="/" element={<Landing />} />

            {/* Auth pages — full-screen, no sidebar */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/verify-otp" element={<VerifyOTP />} />

            {/* Dashboard layout — sidebar + topbar + outlet */}
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="dustbins" element={<DustbinLocator />} />
              <Route path="leaderboard" element={<Leaderboard />} />
              <Route path="waste" element={<WasteClassification />} />
              <Route path="learning" element={<Learning />} />
              <Route path="community" element={<Community />} />

              {/* Protected routes */}
              <Route path="dustbins/add" element={
                <ProtectedRoute><AddDustbin /></ProtectedRoute>
              } />
              <Route path="profile" element={
                <ProtectedRoute><Profile /></ProtectedRoute>
              } />
            </Route>
          </Routes>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
