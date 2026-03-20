// ============================================================
// User Profile Page
// ============================================================
import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Zap, Leaf, Trash2, BookOpen, Users, Wallet, CheckCircle } from 'lucide-react';
import EcoLevelBadge from '../components/EcoLevelBadge';
import toast from 'react-hot-toast';

const NFT_IMAGES = { 1: '🌱', 2: '🌿', 3: '🌳', 4: '🌲' };
const LEVEL_THRESHOLD = { Seed: 0, Sapling: 50, Tree: 200, 'Forest Guardian': 500 };
const NEXT_THRESHOLD = { Seed: 50, Sapling: 200, Tree: 500, 'Forest Guardian': 600 };

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchStats(); setName(user?.name || ''); }, [user]);

  const fetchStats = async () => {
    setLoading(true);
    try { const { data } = await api.get('/users/eco-stats'); setStats(data); }
    catch { toast.error('Failed to load profile'); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', { name });
      updateUser({ name: data.user.name });
      setEditing(false);
      toast.success('Updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleConnectWallet = async () => {
    if (!window.ethereum) { toast.error('MetaMask not found!'); return; }
    try {
      const accts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      await api.put('/users/wallet', { walletAddress: accts[0] });
      updateUser({ walletAddress: accts[0] });
      toast.success('Wallet linked!');
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  const nftLevel = stats?.nftLevel || 1;
  const score = stats?.ecoScore || 0;
  const level = stats?.ecoLevel || 'Seed';
  const nextThresh = NEXT_THRESHOLD[level] || 600;
  const currThresh = LEVEL_THRESHOLD[level] || 0;
  const progressPct = Math.min(((score - currThresh) / (nextThresh - currThresh)) * 100, 100);

  return (
    <>
      <div className="page-header">
        <h1 className="gradient-text">My Profile</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20 }}>
        {/* Left — User Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, #22c55e, #10b981)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.8rem', fontWeight: 700, margin: '0 auto 16px', boxShadow: '0 0 30px rgba(34,197,94,0.25)' }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            {editing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                <input value={name} onChange={(e) => setName(e.target.value)} className="input-field" style={{ textAlign: 'center', fontSize: '0.85rem' }} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={handleSave} disabled={saving} className="btn-primary" style={{ flex: 1, fontSize: '0.8rem', padding: '6px 12px' }}>{saving ? '...' : 'Save'}</button>
                  <button onClick={() => setEditing(false)} className="btn-secondary" style={{ flex: 1, fontSize: '0.8rem', padding: '6px 12px' }}>Cancel</button>
                </div>
              </div>
            ) : (
              <div style={{ marginBottom: 12 }}>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{user?.name}</h2>
                <button onClick={() => setEditing(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', color: '#22c55e', marginTop: 4 }}>Edit Name</button>
              </div>
            )}
            <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)', marginBottom: 8 }}>{user?.email}</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
              {user?.isEmailVerified ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', color: '#22c55e' }}><CheckCircle size={13} /> Verified</span>
              ) : (
                <span style={{ fontSize: '0.7rem', color: '#ef4444' }}>Not verified</span>
              )}
            </div>
            <EcoLevelBadge level={level} />
          </div>

          {/* Wallet */}
          <div className="card">
            <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Wallet size={16} /> Blockchain Wallet
            </h3>
            {user?.walletAddress ? (
              <>
                <p style={{ fontSize: '0.7rem', color: '#22c55e', fontFamily: 'monospace', wordBreak: 'break-all' }}>{user.walletAddress}</p>
                <p style={{ fontSize: '0.65rem', color: '#475569', marginTop: 4 }}>MetaMask linked</p>
              </>
            ) : (
              <button onClick={handleConnectWallet} className="btn-secondary" style={{ width: '100%', fontSize: '0.8rem', borderColor: 'rgba(249,115,22,0.3)', color: '#fb923c' }}>
                <Wallet size={14} /> Connect MetaMask
              </button>
            )}
          </div>
        </div>

        {/* Right */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* NFT Card */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.06), rgba(99,102,241,0.04))', border: '1px solid rgba(168,85,247,0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ fontSize: '3.5rem' }}>{NFT_IMAGES[nftLevel]}</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '0.7rem', color: '#c084fc', fontWeight: 600, marginBottom: 4 }}>Dynamic NFT</p>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{stats?.nftMetadata?.name || 'PrithviLok NFT'}</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-muted)', marginTop: 4 }}>{stats?.nftMetadata?.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {stats?.nftMetadata?.attributes?.map((attr) => (
                    <span key={attr.trait_type} style={{ fontSize: '0.7rem', background: 'rgba(168,85,247,0.08)', color: '#e9d5ff', border: '1px solid rgba(168,85,247,0.15)', padding: '2px 8px', borderRadius: 100 }}>
                      {attr.trait_type}: <strong>{attr.value}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Eco Score Progress */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div>
                <h3 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Eco Impact Score</h3>
                <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Progress to next level</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="gradient-text" style={{ fontSize: '2rem', fontWeight: 800 }}>{score}</div>
                <div style={{ fontSize: '0.7rem', color: '#475569' }}>/ {nextThresh} pts</div>
              </div>
            </div>
            <div className="progress-bar" style={{ marginBottom: 6 }}>
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
            <p style={{ fontSize: '0.7rem', color: '#64748b' }}>{Math.max(0, nextThresh - score)} points to next level</p>
          </div>

          {/* Activity Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            {[
              { icon: Trash2, label: 'Dustbins', value: stats?.dustbinsReported || 0, color: '#22c55e' },
              { icon: BookOpen, label: 'Lessons', value: stats?.lessonsCompleted || 0, color: '#60a5fa' },
              { icon: Users, label: 'Posts', value: stats?.communityPosts || 0, color: '#c084fc' },
              { icon: Zap, label: 'Streak', value: `${stats?.dailyLoginStreak || 0}d`, color: '#facc15' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="card" style={{ textAlign: 'center' }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: `${color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
                  <Icon size={16} style={{ color }} />
                </div>
                <p style={{ fontSize: '1.15rem', fontWeight: 700 }}>{value}</p>
                <p style={{ fontSize: '0.7rem', color: '#64748b' }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
