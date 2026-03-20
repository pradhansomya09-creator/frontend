// ============================================================
// Add New Dustbin Page
// ============================================================
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import api from '../api/axios';
import { Upload, MapPin, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import L from 'leaflet';
import markerIconUrl from 'leaflet/dist/images/marker-icon.png';
import markerShadowUrl from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconUrl: markerIconUrl, shadowUrl: markerShadowUrl });

const LocationPicker = ({ onSelect }) => {
  useMapEvents({ click(e) { onSelect([e.latlng.lat, e.latlng.lng]); } });
  return null;
};

const AddDustbin = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ address: '', type: 'general', isRecyclingCenter: false });
  const [coords, setCoords] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userPos, setUserPos] = useState([21.1458, 79.0882]);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => { const p = [pos.coords.latitude, pos.coords.longitude]; setUserPos(p); setCoords(p); },
      () => {}
    );
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handlePhoto = (e) => { const f = e.target.files[0]; if (!f) return; setPhoto(f); setPreview(URL.createObjectURL(f)); };

  const handleGPS = () => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => { setCoords([pos.coords.latitude, pos.coords.longitude]); toast.success('Location captured!'); },
      () => toast.error('Unable to get GPS')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!coords) { toast.error('Pick a location on the map or use GPS'); return; }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('latitude', coords[0]);
      formData.append('longitude', coords[1]);
      formData.append('address', form.address);
      formData.append('type', form.type);
      formData.append('isRecyclingCenter', form.isRecyclingCenter);
      if (photo) formData.append('photo', photo);
      const { data } = await api.post('/dustbins', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success(`Dustbin added! +${data.ecoPoints?.pointsEarned} eco points 🌿`);
      navigate('/dustbins');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add dustbin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1 className="gradient-text">Add New Dustbin</h1>
        <p>Help your community by reporting a dustbin. Earn +25 eco points!</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 24 }}>
        {/* Form */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#94a3b8', marginBottom: 6 }}>Address / Description</label>
            <input name="address" value={form.address} onChange={handleChange} required placeholder="Near Central Park, Main Road..." className="input-field" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#94a3b8', marginBottom: 6 }}>Bin Type</label>
            <select name="type" value={form.type} onChange={handleChange} className="input-field">
              <option value="general">General Waste</option>
              <option value="recyclable">Recyclable</option>
              <option value="organic">Organic</option>
              <option value="hazardous">Hazardous</option>
              <option value="e-waste">E-Waste</option>
            </select>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '0.85rem', color: '#94a3b8' }}>
            <input type="checkbox" name="isRecyclingCenter" checked={form.isRecyclingCenter} onChange={handleChange} style={{ accentColor: '#22c55e', width: 16, height: 16 }} />
            ♻️ This is a Recycling Center
          </label>
          <button type="button" onClick={handleGPS} className="btn-secondary" style={{ width: '100%' }}>
            <MapPin size={16} /> Use My GPS Location
          </button>
          {coords && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: '#22c55e', background: 'rgba(34,197,94,0.08)', borderRadius: 10, padding: '8px 12px' }}>
              <CheckCircle size={14} /> Location set: {coords[0].toFixed(5)}, {coords[1].toFixed(5)}
            </div>
          )}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#94a3b8', marginBottom: 6 }}>Photo (optional)</label>
            <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '2px dashed var(--color-border)', borderRadius: 12, padding: 24, cursor: 'pointer', transition: 'border-color 0.2s' }}>
              {preview ? (
                <img src={preview} alt="Preview" style={{ maxHeight: 120, borderRadius: 10, objectFit: 'cover' }} />
              ) : (
                <>
                  <Upload size={28} style={{ color: '#475569', marginBottom: 8 }} />
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Click to upload photo</span>
                  <span style={{ fontSize: '0.7rem', color: '#475569', marginTop: 2 }}>Max 5MB, JPG/PNG</span>
                </>
              )}
              <input type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />
            </label>
          </div>
          <button type="submit" onClick={handleSubmit} disabled={loading || !coords} className="btn-primary" style={{ width: '100%' }}>
            {loading ? <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : '🗑️ Submit Dustbin (+25 pts)'}
          </button>
        </div>

        {/* Map */}
        <div>
          <p style={{ fontSize: '0.8rem', color: 'var(--color-muted)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <MapPin size={14} /> Click the map to set exact location
          </p>
          <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--color-border)', height: 450 }}>
            <MapContainer center={userPos} zoom={15} style={{ height: '100%', width: '100%' }}>
              <TileLayer attribution='&copy; OSM' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <LocationPicker onSelect={setCoords} />
              {coords && <Marker position={coords} />}
            </MapContainer>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddDustbin;
