import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, User } from 'lucide-react';
import api from '../api';
import './Home.css';

const Home = () => {
  const [posts, setPosts] = [useState([]), useState(null)][0];
  const [localPosts, setLocalPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await api.get('/posts');
        setLocalPosts(res.data);
      } catch (err) {
        console.error('Failed to fetch posts');
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem' }}>Loading vibrant stories...</div>;

  return (
    <div className="home-container animate-fade-in">
      <header className="hero-section">
        <h1 className="hero-title">Discover Blog</h1>
        <p className="hero-subtitle">Premium stories, dynamic thoughts, and creative minds.</p>
      </header>

      <div className="posts-grid">
        {localPosts.map((post) => (
          <div key={post.id} className="glass-card post-card">
            <div className={`post-thumbnail ${!post.imageUrl ? 'placeholder-gradient' : ''}`}>
              {post.imageUrl && <img src={`http://localhost:5000${post.imageUrl}`} alt={post.title} />}
            </div>
            <div className="post-card-content">
              <h2 className="post-title">{post.title}</h2>
              <p className="post-excerpt">
                {post.content.length > 120 ? post.content.substring(0, 120) + '...' : post.content}
              </p>
              <div className="read-more-wrapper">
                <Link to={`/post/${post.id}`} className="read-more-link">Read More &rarr;</Link>
              </div>
              <div className="post-meta">
                <span className="post-author"><User size={14}/> {post.author?.username}</span>
                <span className="timestamp"><Clock size={14}/> {new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      {localPosts.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          No posts yet. Be the first to share something amazing!
        </div>
      )}
    </div>
  );
};

export default Home;
