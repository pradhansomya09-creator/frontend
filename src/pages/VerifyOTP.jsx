// ============================================================
// OTP Verification Page
// ============================================================
import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const VerifyOTP = () => {
  const { verifyOTP, resendOTP } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || '';

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;
    const n = [...otp]; n[index] = value; setOtp(n);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) inputRefs.current[index - 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const n = [...pasted.split(''), ...Array(6).fill('')].slice(0, 6);
    setOtp(n);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length < 6) { toast.error('Enter all 6 digits'); return; }
    setLoading(true);
    try { await verifyOTP(email, code); navigate('/', { replace: true }); }
    catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    }
    finally { setLoading(false); }
  };

  const handleResend = async () => {
    setResending(true);
    try { await resendOTP(email); setCountdown(60); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setResending(false); }
  };

  if (!email) { navigate('/signup'); return null; }

  return (
    <div className="animated-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 420, textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', width: 56, height: 56, borderRadius: 16, background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
          <Mail size={28} style={{ color: '#22c55e' }} />
        </div>
        <h1 className="gradient-text" style={{ fontFamily: 'Outfit', fontSize: '1.8rem', fontWeight: 700, marginBottom: 8 }}>Verify Email</h1>
        <p style={{ color: 'var(--color-muted)', marginBottom: 4 }}>We sent a 6-digit code to</p>
        <p style={{ color: '#22c55e', fontWeight: 600, marginBottom: 28 }}>{email}</p>

        {/* OTP Inputs */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 24 }}>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (inputRefs.current[i] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={i === 0 ? handlePaste : undefined}
              style={{
                width: 48, height: 56, textAlign: 'center', fontSize: '1.25rem', fontWeight: 700,
                background: 'var(--color-surface2)', border: '2px solid var(--color-border)', borderRadius: 14,
                color: 'white', outline: 'none', transition: 'border-color 0.2s', caretColor: '#22c55e'
              }}
              onFocus={(e) => { e.target.style.borderColor = '#22c55e'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }}
            />
          ))}
        </div>

        <button onClick={handleVerify} disabled={loading || otp.join('').length < 6} className="btn-primary" style={{ width: '100%', padding: '12px 0', marginBottom: 16 }}>
          {loading ? <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : '✅ Verify Code'}
        </button>

        <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Didn't receive it?{' '}
          {countdown > 0 ? (
            <span style={{ color: '#94a3b8' }}>Resend in {countdown}s</span>
          ) : (
            <button onClick={handleResend} disabled={resending}
              style={{ background: 'none', border: 'none', color: '#22c55e', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <RefreshCw size={13} className={resending ? 'animate-spin' : ''} /> Resend OTP
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyOTP;
