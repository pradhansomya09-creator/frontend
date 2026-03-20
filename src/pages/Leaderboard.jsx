// ============================================================
// Leaderboard Page
// ============================================================
import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Trophy, Zap, Trash2, BookOpen } from 'lucide-react';
import EcoLevelBadge from '../components/EcoLevelBadge';

const RANK_COLORS = ['from-yellow-500 to-amber-400', 'from-gray-400 to-gray-300', 'from-orange-600 to-orange-500'];
const RANK_BG = ['linear-gradient(135deg, #eab308, #f59e0b)', 'linear-gradient(135deg, #9ca3af, #d1d5db)', 'linear-gradient(135deg, #ea580c, #f97316)'];

const Leaderboard = () => {
  const { user } = useAuth();
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => { fetchLeaderboard(); }, [filter]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try { const { data } = await api.get(`/leaderboard?timeRange=${filter}`); setLeaders(data); }
    catch { console.error('Failed'); }
    finally { setLoading(false); }
  };

  const myRank = leaders.findIndex((l) => l._id === user?._id) + 1;

  return (
    <>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <h1 className="gradient-text" style={{ fontFamily: 'Outfit', fontSize: '1.5rem', fontWeight: 700, marginBottom: 6 }}>Eco Leaderboard</h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)' }}>Top sustainability champions ranked by Eco Impact Score</p>
        {user && myRank > 0 && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 10,
            background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.15)',
            borderRadius: 100, padding: '6px 16px'
          }}>
            <Trophy size={14} style={{ color: '#22c55e' }} />
            <span style={{ fontSize: '0.8rem', color: '#22c55e' }}>You are ranked <strong>#{myRank}</strong></span>
          </div>
        )}
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 24 }}>
        {[{ value: 'all', label: 'All Time' }, { value: 'active', label: 'Active Users' }].map((f) => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            style={{
              padding: '6px 18px', borderRadius: 100, fontSize: '0.8rem', fontWeight: 600, border: 'none', cursor: 'pointer',
              background: filter === f.value ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'var(--color-surface)',
              color: filter === f.value ? '#000' : '#94a3b8',
              transition: 'all 0.2s'
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Top 3 Podium */}
      {!loading && leaders.length >= 3 && (
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 16, marginBottom: 24 }}>
          {[1, 0, 2].map((idx) => {
            const leader = leaders[idx];
            if (!leader) return null;
            const rank = idx + 1;
            const heights = [96, 80, 64];
            const order = rank === 1 ? 2 : rank === 2 ? 1 : 3;
            return (
              <div key={leader._id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', order }}>
                <div style={{ width: 52, height: 52, borderRadius: '50%', background: RANK_BG[idx], display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.1rem', fontWeight: 700, marginBottom: 8, boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
                  {leader.name?.charAt(0)?.toUpperCase()}
                </div>
                <p style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: 2, maxWidth: 80, textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{leader.name}</p>
                <p style={{ fontSize: '0.7rem', color: '#22c55e', fontWeight: 700, marginBottom: 8 }}>{leader.ecoScore} pts</p>
                <div style={{ width: 76, height: heights[rank === 1 ? 0 : rank === 2 ? 1 : 2], background: RANK_BG[idx], borderRadius: '12px 12px 0 0', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 8 }}>
                  <span style={{ color: 'white', fontWeight: 800, fontSize: '1.1rem' }}>#{rank}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><div className="spinner" /></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {leaders.map((leader, index) => {
            const rank = index + 1;
            const isMe = leader._id === user?._id;
            return (
              <div key={leader._id} className="card card-hover"
                style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px',
                  border: isMe ? '1px solid rgba(34,197,94,0.3)' : undefined,
                  background: isMe ? 'rgba(34,197,94,0.03)' : undefined
                }}
              >
                {/* Rank */}
                <div style={{
                  width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: '0.85rem', flexShrink: 0,
                  background: rank <= 3 ? RANK_BG[rank - 1] : 'rgba(255,255,255,0.04)', color: rank <= 3 ? 'white' : '#64748b'
                }}>
                  {rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : rank}
                </div>
                {/* Avatar */}
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: rank <= 3 ? RANK_BG[rank - 1] : 'linear-gradient(135deg, #475569, #64748b)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>
                  {leader.name?.charAt(0)?.toUpperCase()}
                </div>
                {/* Name */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{leader.name}</p>
                    {isMe && <span style={{ fontSize: '0.65rem', background: 'rgba(34,197,94,0.12)', color: '#4ade80', padding: '2px 8px', borderRadius: 100, fontWeight: 600 }}>You</span>}
                  </div>
                  <EcoLevelBadge level={leader.ecoLevel} />
                </div>
                {/* Stats */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: '0.75rem', color: '#64748b' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Trash2 size={13} />{leader.dustbinsReported}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><BookOpen size={13} />{leader.lessonsCompleted?.length || 0}</span>
                </div>
                {/* Score */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  <Zap size={15} style={{ color: '#facc15' }} />
                  <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{leader.ecoScore}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
};

export default Leaderboard;
