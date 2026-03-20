// ============================================================
// Learning Platform Page
// ============================================================
import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { BookOpen, CheckCircle, Clock, Star, X } from 'lucide-react';
import toast from 'react-hot-toast';

const diffColors = { beginner: 'green', intermediate: 'yellow', advanced: 'red' };

const Learning = () => {
  const { user, updateUser } = useAuth();
  const [lessons, setLessons] = useState([]);
  const [selected, setSelected] = useState(null);
  const [lessonContent, setLessonContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  useEffect(() => { fetchLessons(); }, []);

  const fetchLessons = async () => {
    setLoading(true);
    try { const { data } = await api.get('/learning'); setLessons(data); }
    catch { toast.error('Failed to load lessons'); }
    finally { setLoading(false); }
  };

  const openLesson = async (lesson) => {
    setSelected(lesson);
    try { const { data } = await api.get(`/learning/${lesson.slug}`); setLessonContent(data); }
    catch { toast.error('Failed to load lesson'); }
  };

  const completeLesson = async () => {
    if (!user || !selected) return;
    setCompleting(true);
    try {
      const { data } = await api.post(`/learning/${selected._id}/complete`);
      toast.success(`Completed! +${data.ecoPoints?.pointsEarned} pts 🌿`);
      if (data.ecoPoints?.leveledUp) toast.success(`🎉 Level Up! ${data.ecoPoints.level}`);
      updateUser({ ecoScore: data.ecoPoints?.totalScore, ecoLevel: data.ecoPoints?.level });
      fetchLessons();
      setSelected(null);
      setLessonContent(null);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setCompleting(false); }
  };

  const isCompleted = (id) => user?.lessonsCompleted?.some((l) => l === id || l?._id === id || l?.toString() === id);
  const completedCount = lessons.filter((l) => isCompleted(l._id)).length;
  const progress = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  return (
    <>
      <div className="page-header">
        <h1 className="gradient-text">Learning Platform</h1>
        <p>Complete lessons to earn eco points and level up</p>
      </div>

      {/* Progress */}
      {user && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div>
              <h3 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Your Progress</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>{completedCount}/{lessons.length} lessons</p>
            </div>
            <div className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 800 }}>{progress}%</div>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {/* Lesson Detail */}
      {selected && lessonContent && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <div>
              <p style={{ fontSize: '0.7rem', color: '#22c55e', fontWeight: 600, marginBottom: 4 }}>Chapter {lessonContent.chapter}</p>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{lessonContent.title}</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)', marginTop: 4 }}>{lessonContent.description}</p>
            </div>
            <button onClick={() => { setSelected(null); setLessonContent(null); }}
              style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 4 }}>
              <X size={20} />
            </button>
          </div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            <span className={`badge badge-${diffColors[lessonContent.difficulty] || 'blue'}`} style={{ textTransform: 'capitalize' }}>{lessonContent.difficulty}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: 'var(--color-muted)' }}><Clock size={13} /> {lessonContent.duration} min</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: '#facc15' }}><Star size={13} /> {lessonContent.points} pts</span>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 12, padding: 20, marginBottom: 16, fontSize: '0.85rem', lineHeight: 1.7, color: '#cbd5e1', whiteSpace: 'pre-line' }}>
            {lessonContent.content}
          </div>
          {isCompleted(selected._id) ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#22c55e', fontWeight: 600 }}><CheckCircle size={18} /> Completed!</div>
          ) : (
            <button onClick={completeLesson} disabled={completing} className="btn-primary">
              {completing ? '...' : '✅ Mark as Completed'}
            </button>
          )}
        </div>
      )}

      {/* Lessons Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><div className="spinner" /></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
          {lessons.map((lesson) => {
            const done = isCompleted(lesson._id);
            return (
              <button key={lesson._id} onClick={() => openLesson(lesson)}
                className="card card-hover"
                style={{
                  textAlign: 'left', cursor: 'pointer',
                  border: done ? '1px solid rgba(34,197,94,0.2)' : selected?._id === lesson._id ? '1px solid rgba(34,197,94,0.4)' : undefined,
                  background: done ? 'rgba(34,197,94,0.03)' : undefined
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #22c55e, #10b981)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.8rem' }}>
                    {lesson.chapter}
                  </div>
                  {done ? <CheckCircle size={18} style={{ color: '#22c55e' }} /> : <Star size={14} style={{ color: '#facc15' }} />}
                </div>
                <h3 style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 4, lineHeight: 1.3 }}>{lesson.title}</h3>
                <p style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {lesson.description}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`badge badge-${diffColors[lesson.difficulty] || 'blue'}`} style={{ textTransform: 'capitalize' }}>{lesson.difficulty}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#facc15' }}>+{lesson.points} pts</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
};

export default Learning;
