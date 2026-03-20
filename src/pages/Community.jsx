// ============================================================
// Community Page — Posts + Live Chat
// ============================================================
import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Send, Heart, MessageCircle, Plus, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import EcoLevelBadge from '../components/EcoLevelBadge';

const Community = () => {
  const { user, web3Login } = useAuth();
  const { emit, on } = useSocket();
  const [posts, setPosts] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [newPost, setNewPost] = useState('');
  const [postCategory, setPostCategory] = useState('discussion');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [activeTab, setActiveTab] = useState('posts');
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchPosts();
    const unsubPost = on('community:post', (post) => setPosts((prev) => [post, ...prev]));
    const unsubChat = on('chat:message:receive', (msg) => setChatMessages((prev) => [...prev, msg]));
    return () => { unsubPost?.(); unsubChat?.(); };
  }, []);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages]);

  const fetchPosts = async () => {
    setLoading(true);
    try { const { data } = await api.get('/community'); setPosts(data); }
    catch { toast.error('Failed to load posts'); }
    finally { setLoading(false); }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    setPosting(true);
    try {
      const { data } = await api.post('/community', { content: newPost, category: postCategory });
      setPosts((prev) => [data.post, ...prev]);
      setNewPost('');
      toast.success(`Post created! +${data.ecoPoints?.pointsEarned} pts 🌿`);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setPosting(false); }
  };

  const handleLike = async (postId) => {
    if (!user) { toast.error('Login to like'); return; }
    try {
      const { data } = await api.post(`/community/${postId}/like`);
      setPosts((prev) => prev.map((p) =>
        p._id === postId ? { ...p, likes: data.isLiked ? [...p.likes, user._id] : p.likes.filter((id) => id !== user._id) } : p
      ));
    } catch {}
  };

  const sendChatMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !user) return;
    const msg = { content: chatInput, sender: user.name, senderId: user._id, timestamp: new Date().toISOString() };
    setChatMessages((prev) => [...prev, msg]);
    emit('chat:message', msg);
    setChatInput('');
  };

  const catColors = { discussion: 'blue', tip: 'green', alert: 'red', achievement: 'yellow', question: 'purple' };

  return (
    <>
      <div className="page-header">
        <h1 className="gradient-text">Community</h1>
        <p>Connect with sustainability warriors</p>
      </div>

      {/* Web3 Banner */}
      {user && !user.walletAddress && (
        <div className="card" style={{ background: 'rgba(249,115,22,0.05)', border: '1px solid rgba(249,115,22,0.15)', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fb923c' }}>🦊 Connect MetaMask for Web3 features</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Store posts on IPFS and mint your EcoNFT</p>
          </div>
          <button onClick={async () => {
            if (!window.ethereum) { toast.error('MetaMask not found!'); return; }
            try { const accts = await window.ethereum.request({ method: 'eth_requestAccounts' }); await web3Login(accts[0]); }
            catch { toast.error('Web3 login failed'); }
          }} className="btn-secondary" style={{ borderColor: 'rgba(249,115,22,0.4)', color: '#fb923c' }}>
            <Wallet size={16} /> Connect Wallet
          </button>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['posts', 'chat'].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{
              padding: '8px 20px', borderRadius: 10, fontSize: '0.85rem', fontWeight: 600, border: 'none', cursor: 'pointer',
              background: activeTab === tab ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'var(--color-surface)',
              color: activeTab === tab ? '#000' : '#94a3b8',
              transition: 'all 0.2s'
            }}
          >
            {tab === 'chat' ? '🔴 Live Chat' : '📝 Posts'}
          </button>
        ))}
      </div>

      {/* POSTS TAB */}
      {activeTab === 'posts' && (
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20 }}>
          {/* Create Post */}
          <div className="card" style={{ position: 'sticky', top: 80, alignSelf: 'start' }}>
            <h3 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Plus size={16} style={{ color: '#22c55e' }} /> New Post
            </h3>
            {user ? (
              <form onSubmit={handleCreatePost} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <select value={postCategory} onChange={(e) => setPostCategory(e.target.value)} className="input-field" style={{ fontSize: '0.8rem', padding: '8px 12px' }}>
                  <option value="discussion">💬 Discussion</option>
                  <option value="tip">💡 Tip</option>
                  <option value="alert">🚨 Alert</option>
                  <option value="achievement">🏆 Achievement</option>
                  <option value="question">❓ Question</option>
                </select>
                <textarea value={newPost} onChange={(e) => setNewPost(e.target.value)} placeholder="Share something..." className="input-field" style={{ resize: 'none', height: 100, fontSize: '0.85rem' }} maxLength={2000} />
                <p style={{ textAlign: 'right', fontSize: '0.7rem', color: '#475569' }}>{newPost.length}/2000</p>
                <button type="submit" disabled={posting || !newPost.trim()} className="btn-primary" style={{ width: '100%', fontSize: '0.8rem' }}>
                  {posting ? '...' : '📢 Post +5 pts'}
                </button>
              </form>
            ) : (
              <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Please <a href="/login" style={{ color: '#22c55e' }}>login</a> to post.</p>
            )}
          </div>

          {/* Feed */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><div className="spinner" /></div>
            ) : posts.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 48 }}>
                <p style={{ color: '#64748b' }}>No posts yet. Be the first!</p>
              </div>
            ) : posts.map((post) => (
              <div key={post._id} className="card card-hover">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, #22c55e, #10b981)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>
                    {post.author?.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>{post.author?.name}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <EcoLevelBadge level={post.author?.ecoLevel} />
                      <span style={{ fontSize: '0.7rem', color: '#475569' }}>{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <span className={`badge badge-${catColors[post.category] || 'blue'}`}>{post.category}</span>
                </div>
                <p style={{ color: '#cbd5e1', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: 12 }}>{post.content}</p>
                <div style={{ display: 'flex', gap: 16, borderTop: '1px solid var(--color-border)', paddingTop: 10 }}>
                  <button onClick={() => handleLike(post._id)} style={{
                    display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer',
                    color: post.likes?.includes(user?._id) ? '#f87171' : '#64748b', fontSize: '0.8rem', transition: 'color 0.2s'
                  }}>
                    <Heart size={15} style={{ fill: post.likes?.includes(user?._id) ? '#f87171' : 'none' }} />
                    {post.likes?.length || 0}
                  </button>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: '0.8rem' }}>
                    <MessageCircle size={15} /> {post.comments?.length || 0}
                  </span>
                  {post.ipfsHash && <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: '#c084fc' }}>🔗 IPFS</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CHAT TAB */}
      {activeTab === 'chat' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: 540 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ fontWeight: 600, fontSize: '0.9rem' }}>🔴 Live Community Chat</h3>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.7rem', color: '#22c55e' }}>
              <span className="pulse-dot" /> Real-time
            </span>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 4 }}>
            {chatMessages.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#475569', fontSize: '0.85rem', marginTop: 40 }}>No messages yet. Say hello! 👋</p>
            ) : chatMessages.map((msg, i) => {
              const isMine = msg.senderId === user?._id;
              return (
                <div key={i} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    maxWidth: '75%', borderRadius: 16, padding: '10px 14px',
                    background: isMine ? 'rgba(34,197,94,0.12)' : 'var(--color-surface2)',
                    border: `1px solid ${isMine ? 'rgba(34,197,94,0.15)' : 'var(--color-border)'}`
                  }}>
                    {!isMine && <p style={{ fontSize: '0.7rem', color: '#22c55e', fontWeight: 600, marginBottom: 2 }}>{msg.sender}</p>}
                    <p style={{ fontSize: '0.85rem', color: '#e2e8f0' }}>{msg.content}</p>
                    <p style={{ fontSize: '0.65rem', color: '#475569', marginTop: 4 }}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>
          {user ? (
            <form onSubmit={sendChatMessage} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Type a message..." className="input-field" style={{ flex: 1, padding: '10px 14px', fontSize: '0.85rem' }} maxLength={500} />
              <button type="submit" disabled={!chatInput.trim()} className="btn-primary" style={{ padding: '10px 14px', borderRadius: 12 }}>
                <Send size={16} />
              </button>
            </form>
          ) : (
            <div style={{ textAlign: 'center', fontSize: '0.85rem', color: '#64748b', padding: 12, borderTop: '1px solid var(--color-border)' }}>
              <a href="/login" style={{ color: '#22c55e' }}>Login</a> to chat
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Community;
