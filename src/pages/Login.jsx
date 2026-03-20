// ============================================================
// Login Page
// ============================================================
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Leaf, Eye, EyeOff, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const { login, web3Login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [web3Loading, setWeb3Loading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      const { data } = err.response || {};
      if (data?.needsVerification) {
        toast.error('Verify your email first!');
        navigate('/verify-otp', { state: { email: form.email } });
      } else {
        toast.error(data?.message || 'Login failed');
      }
    } finally { setLoading(false); }
  };

  const handleWeb3Login = async () => {
    if (!window.ethereum) { toast.error('MetaMask not detected!'); return; }
    setWeb3Loading(true);
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      await web3Login(accounts[0]);
      navigate(from, { replace: true });
    } catch (err) { toast.error(err.response?.data?.message || 'Web3 login failed'); }
    finally { setWeb3Loading(false); }
  };

  return (
    <div className="animated-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div className="glow-green" style={{ display: 'inline-flex', width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg, #22c55e, #10b981)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
            <Leaf size={28} style={{ color: 'white' }} />
          </div>
          <h1 className="gradient-text" style={{ fontFamily: 'Outfit', fontSize: '1.8rem', fontWeight: 700 }}>Welcome Back</h1>
          <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem', marginTop: 4 }}>Sign in to PrithviLok</p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: 32 }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#94a3b8', marginBottom: 6 }}>Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" className="input-field" required />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#94a3b8', marginBottom: 6 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} placeholder="••••••••" className="input-field" style={{ paddingRight: 44 }} required />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '12px 0' }}>
              {loading ? <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
            <span style={{ fontSize: '0.75rem', color: '#475569' }}>or continue with</span>
            <div style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
          </div>

          {/* MetaMask */}
          <button onClick={handleWeb3Login} disabled={web3Loading}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '12px 0',
              borderRadius: 12, border: '1px solid rgba(249,115,22,0.3)', background: 'rgba(249,115,22,0.08)', color: '#fb923c',
              fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', transition: 'all 0.2s'
            }}>
            <Wallet size={18} />
            {web3Loading ? 'Connecting...' : 'Connect MetaMask'}
          </button>

          <p style={{ textAlign: 'center', fontSize: '0.85rem', color: '#64748b', marginTop: 24 }}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color: '#22c55e', fontWeight: 600, textDecoration: 'none' }}>Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
