import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Trash2, PlusCircle } from 'lucide-react';
import api from '../api';
import './Dashboard.css';

const Dashboard = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      const res = await api.get('/posts/user/me');
      setPosts(res.data);
    } catch (err) {
      console.error('Failed to fetch user posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await api.delete(`/posts/${id}`);
        setPosts(posts.filter(p => p.id !== id));
      } catch (err) {
        console.error('Failed to delete post');
        alert('Could not delete post');
      }
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem' }}>Loading your content...</div>;

  return (
    <div className="dashboard-container animate-fade-in">
      <div className="dashboard-header">
        <h2 style={{ fontSize: '2rem' }}>Your Dashboard</h2>
        <Link to="/create" className="btn-primary">
          <PlusCircle size={18}/> New Post
        </Link>
      </div>

      <div className="dashboard-list">
        {posts.length === 0 ? (
          <div className="glass-card" style={{ textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>You haven't written any posts yet.</p>
            <Link to="/create" className="btn-primary">Start Writing</Link>
          </div>
        ) : (
          posts.map(post => (
            <div key={post.id} className="glass-card dash-post-item">
              <div className="dash-post-info">
                <Link to={`/post/${post.id}`} className="dash-post-title">{post.title}</Link>
                <div className="timestamp">Last updated: {new Date(post.updatedAt).toLocaleDateString()}</div>
              </div>
              <div className="dash-post-actions">
                <Link to={`/edit/${post.id}`} className="btn-secondary" style={{ padding: '0.5rem', display: 'flex' }}>
                  <Edit3 size={18}/>
                </Link>
                <button onClick={() => handleDelete(post.id)} className="btn-danger" style={{ padding: '0.5rem', display: 'flex' }}>
                  <Trash2 size={18}/>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;
