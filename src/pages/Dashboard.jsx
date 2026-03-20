// ============================================================
// Dashboard — Next-Gen Environmental Control Panel
// ============================================================
import { useState, useEffect, useRef } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Wind, Droplets, Thermometer, Activity, Users, Leaf,
  Trash2, Zap, Globe2,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

/* ─────────────────────────────────────────── */
/* AQI colour lookup                           */
/* ─────────────────────────────────────────── */
const AQI_COLORS = {
  Good: '#22c55e', Moderate: '#facc15',
  'Unhealthy for Sensitive Groups': '#f97316',
  Unhealthy: '#ef4444', 'Very Unhealthy': '#a855f7', Hazardous: '#7f1d1d',
};

/* ─────────────────────────────────────────── */
/* Animated mini Earth (pure CSS)              */
/* ─────────────────────────────────────────── */
const MiniEarth = () => (
  <div className="mini-earth-wrap">
    <div className="mini-earth-glow" />
    <div className="mini-earth-ring ring-1" />
    <div className="mini-earth-ring ring-2" />
    <div className="mini-earth-body">
      <Globe2 size={28} strokeWidth={1.2} style={{ color: '#22c55e' }} />
    </div>
  </div>
);

/* ─────────────────────────────────────────── */
/* Chart tooltip                               */
/* ─────────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      borderRadius: 12, padding: '10px 14px',
      background: 'rgba(8,12,26,0.97)',
      border: '1px solid rgba(34,197,94,0.25)',
      backdropFilter: 'blur(16px)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
    }}>
      <p style={{ fontSize: '0.68rem', color: '#475569', marginBottom: 4, letterSpacing: '0.05em' }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color, fontSize: '0.8rem', fontWeight: 700 }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

/* ─────────────────────────────────────────── */
/* Premium Stat Card                           */
/* ─────────────────────────────────────────── */
const StatCard = ({ icon: Icon, label, value, sub, color, glow, badge, live = true }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="neo-stat-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 22,
        padding: '24px 22px',
        position: 'relative',
        overflow: 'hidden',
        cursor: 'default',
        /* Glass base */
        background: hovered
          ? `linear-gradient(145deg, rgba(${hexToRgb(color)},0.10) 0%, rgba(12,20,40,0.92) 60%)`
          : 'linear-gradient(145deg, rgba(12,20,40,0.88) 0%, rgba(8,13,28,0.92) 100%)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: `1px solid ${hovered ? color + '60' : color + '25'}`,
        boxShadow: hovered
          ? `0 0 0 1px ${color}30, 0 12px 48px ${glow}, inset 0 1px 0 rgba(255,255,255,0.07)`
          : `0 4px 24px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.04)`,
        transform: hovered ? 'translateY(-6px) scale(1.03)' : 'translateY(0) scale(1)',
        transition: 'all 0.35s cubic-bezier(0.34,1.3,0.64,1)',
      }}
    >
      {/* Top-edge light reflection */}
      <div style={{
        position: 'absolute', top: 0, left: '10%', right: '10%', height: '1px',
        background: `linear-gradient(90deg, transparent, ${color}80, rgba(255,255,255,0.3), ${color}80, transparent)`,
        opacity: hovered ? 1 : 0.4,
        transition: 'opacity 0.35s ease',
      }} />

      {/* Corner ambient glow */}
      <div style={{
        position: 'absolute', top: -40, right: -40,
        width: 140, height: 140, borderRadius: '50%',
        background: glow, filter: 'blur(45px)',
        opacity: hovered ? 0.55 : 0.22,
        transition: 'opacity 0.35s ease',
        pointerEvents: 'none',
      }} />

      {/* Top row — icon + badge + live dot */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
        {/* Icon box */}
        <div style={{
          width: 46, height: 46, borderRadius: 14,
          background: `linear-gradient(135deg, ${color}22, ${color}0a)`,
          border: `1.5px solid ${color}${hovered ? '70' : '40'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: hovered ? `0 0 20px ${color}50, 0 0 8px ${color}30` : `0 0 10px ${color}20`,
          transition: 'all 0.35s ease',
          transform: hovered ? 'scale(1.1) rotate(6deg)' : 'scale(1) rotate(0deg)',
        }}>
          <Icon size={20} strokeWidth={1.5} style={{
            color,
            filter: hovered ? `drop-shadow(0 0 5px ${color})` : 'none',
            transition: 'filter 0.3s ease',
          }} />
        </div>

        {/* Right cluster: live dot + badge */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          {/* Live status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%',
              background: live ? '#22c55e' : '#ef4444',
              boxShadow: live ? '0 0 6px #22c55e, 0 0 12px rgba(34,197,94,0.4)' : '0 0 6px #ef4444',
              animation: live ? 'live-pulse 2s ease-in-out infinite' : 'none',
            }} />
            <span style={{ fontSize: '0.6rem', color: live ? '#4ade80' : '#f87171', fontWeight: 700, letterSpacing: '0.1em' }}>
              {live ? 'LIVE' : 'OFFLINE'}
            </span>
          </div>
          {/* Badge */}
          {badge && (
            <span style={{
              fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.1em',
              padding: '2px 9px', borderRadius: 100,
              background: `${color}12`, color,
              border: `1px solid ${color}35`,
              textTransform: 'uppercase',
            }}>
              {badge}
            </span>
          )}
        </div>
      </div>

      {/* Value */}
      <div style={{
        fontFamily: "'Outfit', sans-serif",
        fontSize: '2.4rem', fontWeight: 800, lineHeight: 1,
        color: '#f1f5f9', marginBottom: 8,
        textShadow: hovered ? `0 0 20px ${color}60` : 'none',
        transition: 'text-shadow 0.35s ease',
        letterSpacing: '-0.01em',
      }}>
        {value}
      </div>

      {/* Label */}
      <p style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 500, marginBottom: 2 }}>{label}</p>
      {sub && <p style={{ fontSize: '0.68rem', color: '#334155', marginTop: 2, lineHeight: 1.4 }}>{sub}</p>}

      {/* Animated bottom accent */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px',
        background: `linear-gradient(90deg, transparent 0%, ${color}${hovered ? '90' : '40'} 50%, transparent 100%)`,
        transition: 'all 0.35s ease',
      }} />

      {/* Shimmer sweep on hover */}
      {hovered && (
        <div className="card-shimmer" style={{ '--shimmer-color': color }} />
      )}
    </div>
  );
};

/* helper: hex → "r,g,b" */
function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

/* ─────────────────────────────────────────── */
/* Chart Card                                  */
/* ─────────────────────────────────────────── */
const ChartCard = ({ icon: Icon, title, color, children }) => (
  <div style={{
    borderRadius: 22, padding: '22px 20px',
    background: 'linear-gradient(145deg, rgba(10,16,34,0.92), rgba(6,10,22,0.95))',
    border: '1px solid rgba(255,255,255,0.06)',
    backdropFilter: 'blur(24px)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04), 0 4px 24px rgba(0,0,0,0.4)',
    position: 'relative', overflow: 'hidden',
  }}>
    {/* Top reflection */}
    <div style={{
      position: 'absolute', top: 0, left: '20%', right: '20%', height: 1,
      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)',
    }} />
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
      <div style={{
        width: 34, height: 34, borderRadius: 10,
        background: `${color}14`, border: `1px solid ${color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 0 12px ${color}20`,
      }}>
        <Icon size={15} strokeWidth={1.5} style={{ color }} />
      </div>
      <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: '0.88rem', color: '#cbd5e1' }}>
        {title}
      </span>
      <div style={{ flex: 1 }} />
      <div style={{
        width: 5, height: 5, borderRadius: '50%',
        background: color, boxShadow: `0 0 6px ${color}`,
        animation: 'live-pulse 2s ease-in-out infinite',
      }} />
    </div>
    {children}
  </div>
);

/* ─────────────────────────────────────────── */
/* Main Dashboard                              */
/* ─────────────────────────────────────────── */
const Dashboard = () => {
  const { user } = useAuth();
  const [weather, setWeather]   = useState(null);
  const [aqi, setAqi]           = useState(null);
  const [wqi, setWqi]           = useState(null);
  const [trends, setTrends]     = useState(null);
  const [location, setLocation] = useState({ lat: 21.1458, lon: 79.0882 });
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => {}
    );
  }, []);

  useEffect(() => { fetchEnvData(); }, [location]);

  const fetchEnvData = async () => {
    setLoading(true);
    try {
      const [wRes, aRes, qRes, tRes] = await Promise.all([
        api.get(`/environment/weather?lat=${location.lat}&lon=${location.lon}`),
        api.get(`/environment/aqi?lat=${location.lat}&lon=${location.lon}`),
        api.get(`/environment/wqi?lat=${location.lat}&lon=${location.lon}`),
        api.get('/environment/dashboard-stats'),
      ]);
      setWeather(wRes.data); setAqi(aRes.data);
      setWqi(qRes.data);    setTrends(tRes.data);
    } catch (e) {
      console.error('Env fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 420, flexDirection: 'column', gap: 16 }}>
      <div className="neo-spinner" />
      <p style={{ fontSize: '0.72rem', color: '#22c55e', letterSpacing: '0.25em', fontWeight: 700 }}>INITIALISING SYSTEM</p>
    </div>
  );

  const aqiColor = AQI_COLORS[aqi?.status] || '#facc15';
  const ecoScore = user?.ecoScore || 0;
  const ecoPct   = Math.min((ecoScore / 1000) * 100, 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

      {/* ═══ WELCOME BANNER ═══ */}
      <div className="banner-card" style={{ position: 'relative', overflow: 'hidden' }}>
        {/* Deep background blobs */}
        <div className="blob blob-green" />
        <div className="blob blob-cyan" />

        {/* Mini floating Earth – top right */}
        <div style={{ position: 'absolute', top: '50%', right: 32, transform: 'translateY(-50%)', opacity: 0.75, pointerEvents: 'none' }}>
          <MiniEarth />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20, position: 'relative' }}>
          {/* Left: greeting */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{
                width: 7, height: 7, borderRadius: '50%', background: '#22c55e',
                boxShadow: '0 0 8px #22c55e, 0 0 20px rgba(34,197,94,0.4)',
                animation: 'live-pulse 2s ease-in-out infinite',
              }} />
              <span style={{ fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.25em', color: '#22c55e', textTransform: 'uppercase' }}>
                System Online • All Sensors Active
              </span>
            </div>
            <h2 style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: 'clamp(1.3rem, 3vw, 1.75rem)',
              fontWeight: 800, marginBottom: 6, color: '#f1f5f9', lineHeight: 1.2,
            }}>
              {user ? `Welcome back, ${user.name}` : 'PrithviLok Control Center'} 🌍
            </h2>
            <p style={{ fontSize: '0.83rem', color: '#4a5568', lineHeight: 1.5 }}>
              Real-time environmental intelligence · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>

          {/* Right: eco score */}
          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, paddingRight: 140 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.6rem', color: '#334155', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>ECO SCORE</div>
                <div style={{
                  fontFamily: "'Outfit', sans-serif", fontSize: '2.2rem', fontWeight: 900, lineHeight: 1,
                  background: 'linear-gradient(135deg, #22c55e, #06b6d4)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                }}>
                  {ecoScore}
                </div>
                <div style={{ width: 90, height: 3, borderRadius: 100, background: 'rgba(255,255,255,0.05)', marginTop: 8 }}>
                  <div style={{ width: `${ecoPct}%`, height: '100%', borderRadius: 100, background: 'linear-gradient(90deg, #22c55e, #06b6d4)', boxShadow: '0 0 10px rgba(34,197,94,0.6)' }} />
                </div>
              </div>
              <div style={{ width: 1, height: 50, background: 'rgba(255,255,255,0.06)' }} />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.6rem', color: '#334155', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 6 }}>LEVEL</div>
                <div style={{
                  fontSize: '0.82rem', fontWeight: 700, color: '#4ade80',
                  padding: '5px 14px', borderRadius: 100,
                  background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)',
                  boxShadow: '0 0 12px rgba(34,197,94,0.15)',
                }}>
                  {user.ecoLevel || 'Seed'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ═══ STAT CARDS ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18 }}>
        <StatCard
          icon={Thermometer} badge="Weather" label="Temperature"
          value={`${weather?.temp ?? '--'}°C`}
          sub={weather?.description || 'No data'}
          color="#60a5fa" glow="rgba(96,165,250,0.28)"
        />
        <StatCard
          icon={Wind} badge="AQI" label="Air Quality Index"
          value={aqi?.aqi ?? '--'}
          sub={aqi?.status || 'No data'}
          color={aqiColor} glow={`${aqiColor}40`}
        />
        <StatCard
          icon={Droplets} badge="WQI" label="Water Quality"
          value={wqi?.wqi ?? '--'}
          sub={wqi?.ph ? `pH ${wqi.ph} · ${wqi.turbidity || ''}` : 'No data'}
          color="#22d3ee" glow="rgba(34,211,238,0.28)"
        />
        <StatCard
          icon={Activity} badge="Wind" label="Wind Speed"
          value={weather?.windSpeed != null ? `${weather.windSpeed}` : '--'}
          sub={`${weather?.location || 'Current Location'} · m/s`}
          color="#22c55e" glow="rgba(34,197,94,0.28)"
        />
      </div>

      {/* ═══ CHARTS ═══ */}
      {trends && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18 }}>
          <ChartCard icon={Wind} title="7-Day AQI Trend" color="#facc15">
            <ResponsiveContainer width="100%" height={165}>
              <AreaChart data={trends.aqiTrend}>
                <defs>
                  <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#facc15" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#facc15" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="date" tick={{ fill: '#2d3a52', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#2d3a52', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="value" name="AQI" stroke="#facc15" fill="url(#ag)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard icon={Droplets} title="7-Day WQI Trend" color="#22d3ee">
            <ResponsiveContainer width="100%" height={165}>
              <AreaChart data={trends.wqiTrend}>
                <defs>
                  <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#22d3ee" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="date" tick={{ fill: '#2d3a52', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#2d3a52', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="value" name="WQI" stroke="#22d3ee" fill="url(#wg)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard icon={Thermometer} title="7-Day Temperature" color="#60a5fa">
            <ResponsiveContainer width="100%" height={165}>
              <AreaChart data={trends.tempTrend}>
                <defs>
                  <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#60a5fa" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="date" tick={{ fill: '#2d3a52', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#2d3a52', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="value" name="Temp °C" stroke="#60a5fa" fill="url(#tg)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}

      {/* ═══ ECO ACTIONS ═══ */}
      <div className="eco-actions-card">
        <div className="blob blob-green-sm" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20, position: 'relative' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <div style={{ width: 30, height: 30, borderRadius: 10, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 12px rgba(34,197,94,0.15)' }}>
                <Leaf size={15} strokeWidth={1.5} style={{ color: '#22c55e' }} />
              </div>
              <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#e2e8f0' }}>
                Earn Eco Points
              </h3>
            </div>
            <p style={{ fontSize: '0.78rem', color: '#3d4f6b', paddingLeft: 38 }}>Take actions to boost your Environmental Impact Score</p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {[
              { icon: Trash2,   label: 'Add Dustbin',    pts: 25, color: '#22c55e' },
              { icon: Activity, label: 'Report Issue',   pts: 15, color: '#22d3ee' },
              { icon: Users,    label: 'Community Post', pts: 5,  color: '#a78bfa' },
              { icon: Zap,      label: 'Daily Login',    pts: 2,  color: '#facc15' },
            ].map(({ icon: I, label, pts, color }) => (
              <EcoChip key={label} icon={I} label={label} pts={pts} color={color} />
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};

/* ── Eco chip with hover ── */
const EcoChip = ({ icon: Icon, label, pts, color }) => {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        background: hov ? `${color}12` : 'rgba(255,255,255,0.03)',
        border: `1px solid ${hov ? color + '50' : color + '20'}`,
        borderRadius: 12, padding: '9px 14px',
        backdropFilter: 'blur(8px)',
        boxShadow: hov ? `0 0 14px ${color}25` : 'none',
        transform: hov ? 'translateY(-2px)' : 'none',
        transition: 'all 0.25s ease', cursor: 'default',
      }}
    >
      <div style={{ width: 26, height: 26, borderRadius: 8, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={13} strokeWidth={1.5} style={{ color }} />
      </div>
      <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: '0.78rem', fontWeight: 800, color, fontFamily: "'Outfit', sans-serif" }}>+{pts}</span>
    </div>
  );
};

export default Dashboard;
