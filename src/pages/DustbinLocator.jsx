// ============================================================
// Dustbin Locator Page — Leaflet Map
// ============================================================
import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Plus, Trash2, Star } from 'lucide-react';
import toast from 'react-hot-toast';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconUrl: markerIcon, iconRetinaUrl: markerIcon2x, shadowUrl: markerShadow });

const createIcon = (color) => L.divIcon({
  className: '',
  html: `<div style="width:26px;height:26px;background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.4);" />`,
  iconSize: [26, 26],
  iconAnchor: [13, 26],
  popupAnchor: [0, -26],
});

const typeColors = { general: '#6b7280', recyclable: '#22c55e', organic: '#84cc16', hazardous: '#ef4444', 'e-waste': '#a855f7' };
const statusColors = { functional: '#22c55e', overflow: '#f97316', damaged: '#ef4444', removed: '#6b7280' };

const DustbinLocator = () => {
  const [dustbins, setDustbins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showRecyclingOnly, setShowRecyclingOnly] = useState(false);
  const [userPos, setUserPos] = useState([21.1458, 79.0882]);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
      () => {}
    );
    fetchDustbins();
  }, []);

  const fetchDustbins = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterType) params.append('type', filterType);
      if (filterStatus) params.append('status', filterStatus);
      if (showRecyclingOnly) params.append('isRecyclingCenter', 'true');
      const { data } = await api.get(`/dustbins?${params.toString()}`);
      setDustbins(data);
    } catch {
      toast.error('Failed to fetch dustbins');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDustbins(); }, [filterType, filterStatus, showRecyclingOnly]);

  return (
    <>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 className="gradient-text" style={{ fontFamily: 'Outfit', fontSize: '1.5rem', fontWeight: 700 }}>Dustbin Locator</h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)', marginTop: 2 }}>{dustbins.length} dustbin{dustbins.length !== 1 ? 's' : ''} found</p>
        </div>
        <Link to="/dustbins/add" className="btn-primary">
          <Plus size={16} /> Add Dustbin
        </Link>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input-field" style={{ width: 'auto', padding: '8px 12px', fontSize: '0.8rem' }}>
          <option value="">All Types</option>
          <option value="general">General</option>
          <option value="recyclable">Recyclable</option>
          <option value="organic">Organic</option>
          <option value="hazardous">Hazardous</option>
          <option value="e-waste">E-Waste</option>
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field" style={{ width: 'auto', padding: '8px 12px', fontSize: '0.8rem' }}>
          <option value="">All Statuses</option>
          <option value="functional">Functional</option>
          <option value="overflow">Overflow</option>
          <option value="damaged">Damaged</option>
        </select>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 12, padding: '6px 14px', fontSize: '0.8rem', color: '#94a3b8' }}>
          <input type="checkbox" checked={showRecyclingOnly} onChange={(e) => setShowRecyclingOnly(e.target.checked)} style={{ accentColor: '#22c55e' }} />
          ♻️ Recycling Only
        </label>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
        {Object.entries(typeColors).map(([type, color]) => (
          <span key={type} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.7rem', color: '#64748b' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: color, display: 'inline-block' }} />
            {type}
          </span>
        ))}
      </div>

      {/* Map */}
      <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--color-border)', height: 520 }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', background: 'var(--color-surface)' }}>
            <div className="spinner" />
          </div>
        ) : (
          <MapContainer center={userPos} zoom={14} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Circle center={userPos} radius={200} pathOptions={{ color: '#22c55e', fillColor: '#22c55e', fillOpacity: 0.12 }} />
            {dustbins.map((d) => {
              const [lng, lat] = d.location.coordinates;
              return (
                <Marker key={d._id} position={[lat, lng]} icon={createIcon(typeColors[d.type] || '#6b7280')}>
                  <Popup>
                    <div style={{ minWidth: 180 }}>
                      <div style={{ fontWeight: 700, textTransform: 'capitalize', marginBottom: 4 }}>{d.type} Bin</div>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: 6 }}>{d.address}</p>
                      <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                        <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: 100, background: statusColors[d.status] + '18', color: statusColors[d.status], fontWeight: 600 }}>
                          {d.status}
                        </span>
                        {d.isRecyclingCenter && <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: 100, background: '#dbeafe', color: '#2563eb', fontWeight: 600 }}>♻️ Center</span>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', color: '#6b7280' }}>
                        <Star size={12} style={{ color: '#facc15' }} />
                        {d.cleanlinessRating}/5 ({d.totalRatings} ratings)
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        )}
      </div>
    </>
  );
};

export default DustbinLocator;
