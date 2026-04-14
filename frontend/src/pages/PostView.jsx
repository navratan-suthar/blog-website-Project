import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Clock } from 'lucide-react';
import api from '../api';
import './PostView.css';

const PostView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/posts/${id}`)
      .then(res => setPost(res.data))
      .catch(err => {
        console.error(err);
        navigate('/'); // redirect on error
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem' }}>Loading story...</div>;
  if (!post) return <div style={{ textAlign: 'center', padding: '4rem' }}>Post not found</div>;

  return (
    <div className="post-view-container animate-fade-in">
      <Link to="/" className="btn-secondary view-back-btn">
        <ArrowLeft size={16} /> Back to stories
      </Link>
      
      <article className="glass-card full-post-card">
        {post.imageUrl && (
          <div className="full-post-hero">
            <img src={`http://localhost:5000${post.imageUrl}`} alt={post.title} />
          </div>
        )}
        <header className="post-header">
          <h1 className="full-post-title">{post.title}</h1>
          <div className="full-post-meta">
            <span className="meta-item"><User size={16}/> {post.author.username}</span>
            <span className="meta-item"><Clock size={16}/> {new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
        </header>
        
        <div className="post-content">
          {post.content.split('\n').map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </article>
    </div>
  );
};

export default PostView;
