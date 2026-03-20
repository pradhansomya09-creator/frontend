// ============================================================
// Waste Classification Page (UI Only)
// ============================================================
import { useState } from 'react';
import { Upload, ScanLine, Info } from 'lucide-react';

const categories = [
  { name: 'Plastic', emoji: '🧴', desc: 'Bottles, bags, packaging', color: '#3b82f6' },
  { name: 'Paper', emoji: '📄', desc: 'Newspapers, cardboard, boxes', color: '#facc15' },
  { name: 'Organic', emoji: '🍎', desc: 'Food scraps, garden waste', color: '#22c55e' },
  { name: 'Metal', emoji: '🥫', desc: 'Cans, foil, metal parts', color: '#94a3b8' },
  { name: 'Glass', emoji: '🫙', desc: 'Bottles, jars, glass products', color: '#14b8a6' },
  { name: 'E-Waste', emoji: '💻', desc: 'Electronics, batteries, cables', color: '#a855f7' },
  { name: 'Hazardous', emoji: '⚠️', desc: 'Chemicals, paint, medical', color: '#ef4444' },
  { name: 'Textile', emoji: '👕', desc: 'Clothes, fabric, shoes', color: '#ec4899' },
];

const WasteClassification = () => {
  const [preview, setPreview] = useState(null);
  const [classifying, setClassifying] = useState(false);
  const [result, setResult] = useState(null);

  const handleImageUpload = (e) => { const f = e.target.files?.[0]; if (!f) return; setPreview(URL.createObjectURL(f)); setResult(null); };
  const handleDrop = (e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (!f) return; setPreview(URL.createObjectURL(f)); setResult(null); };

  const handleClassify = () => {
    if (!preview) return;
    setClassifying(true);
    setResult(null);
    setTimeout(() => {
      const mock = categories[Math.floor(Math.random() * categories.length)];
      setResult({
        category: mock.name, emoji: mock.emoji,
        confidence: (Math.random() * 20 + 78).toFixed(1),
        recyclable: ['Plastic', 'Paper', 'Metal', 'Glass', 'Textile'].includes(mock.name),
        tips: [
          `Separate ${mock.name.toLowerCase()} waste from other types`,
          `Dispose at designated ${mock.name.toLowerCase()} collection points`,
          `Rinse items before recycling to prevent contamination`,
        ],
      });
      setClassifying(false);
    }, 2000);
  };

  return (
    <>
      <div className="page-header">
        <h1 className="gradient-text">Waste Classifier</h1>
        <p>Upload a photo to classify your waste type</p>
      </div>

      {/* AI Notice */}
      <div className="card" style={{ background: 'rgba(234,179,8,0.05)', border: '1px solid rgba(234,179,8,0.15)', marginBottom: 20, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <Info size={18} style={{ color: '#facc15', flexShrink: 0, marginTop: 2 }} />
        <div>
          <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fde047' }}>AI Model Coming Soon</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginTop: 2 }}>
            This is a preview UI with mock classifications. A trained ML model will replace this soon!
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 20 }}>
        {/* Upload Area */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ fontWeight: 600, fontSize: '1rem' }}>Upload Waste Image</h2>
          <label
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              border: '2px dashed var(--color-border)', borderRadius: 14, padding: 32, cursor: 'pointer',
              minHeight: 200, transition: 'border-color 0.2s'
            }}
          >
            {preview ? (
              <img src={preview} alt="Uploaded waste" style={{ maxHeight: 180, objectFit: 'contain', borderRadius: 14 }} />
            ) : (
              <>
                <Upload size={40} style={{ color: '#475569', marginBottom: 12 }} />
                <p style={{ color: '#94a3b8', fontWeight: 500, fontSize: '0.9rem' }}>Drop image here or click to upload</p>
                <p style={{ fontSize: '0.7rem', color: '#475569', marginTop: 4 }}>PNG, JPG, WebP up to 5MB</p>
              </>
            )}
            <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
          </label>

          <button onClick={handleClassify} disabled={!preview || classifying} className="btn-primary" style={{ width: '100%' }}>
            {classifying ? (
              <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Classifying...</>
            ) : (
              <><ScanLine size={16} /> Classify Waste</>
            )}
          </button>

          {/* Result */}
          {result && (
            <div className="card" style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.08), rgba(16,185,129,0.04))', border: '1px solid rgba(34,197,94,0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <span style={{ fontSize: '2.5rem' }}>{result.emoji}</span>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{result.category}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>Confidence: <span style={{ color: '#22c55e', fontWeight: 700 }}>{result.confidence}%</span></p>
                </div>
                <span className={`badge ${result.recyclable ? 'badge-green' : 'badge-red'}`}>
                  {result.recyclable ? '♻️ Recyclable' : '🗑️ Non-Recyclable'}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {result.tips.map((tip, i) => (
                  <p key={i} style={{ fontSize: '0.75rem', color: 'var(--color-muted)', display: 'flex', gap: 8 }}>
                    <span style={{ color: '#22c55e' }}>•</span> {tip}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Waste Types Guide */}
        <div className="card">
          <h2 style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 16 }}>Waste Types Guide</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            {categories.map((cat) => (
              <div key={cat.name} style={{
                display: 'flex', alignItems: 'flex-start', gap: 10, padding: 12, borderRadius: 12,
                background: 'rgba(255,255,255,0.03)', transition: 'background 0.2s', cursor: 'default'
              }}>
                <span style={{ fontSize: '1.5rem' }}>{cat.emoji}</span>
                <div>
                  <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>{cat.name}</p>
                  <p style={{ fontSize: '0.7rem', color: '#64748b' }}>{cat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default WasteClassification;
