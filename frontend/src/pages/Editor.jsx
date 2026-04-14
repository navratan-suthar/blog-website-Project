import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import api from '../api';
import './Editor.css';

const Editor = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;
  
  const [formData, setFormData] = useState({ title: '', content: '', imageUrl: '' });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEditing) {
      setLoading(true);
      api.get(`/posts/${id}`)
        .then(res => setFormData({ title: res.data.title, content: res.data.content, imageUrl: res.data.imageUrl || '' }))
        .catch(err => alert('Failed to fetch post details'))
        .finally(() => setLoading(false));
    }
  }, [id, isEditing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let finalImageUrl = formData.imageUrl;

      if (imageFile) {
        const uploadData = new FormData();
        uploadData.append('image', imageFile);
        const uploadRes = await api.post('/upload', uploadData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        finalImageUrl = uploadRes.data.imageUrl;
      }

      const postPayload = { ...formData, imageUrl: finalImageUrl };

      if (isEditing) {
        await api.put(`/posts/${id}`, postPayload);
      } else {
        await api.post('/posts', postPayload);
      }
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert('Failed to save post');
    } finally {
      setSaving(false);
    }
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
      setFormData({ ...formData, imageUrl: URL.createObjectURL(e.target.files[0]) });
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem' }}>Loading editor...</div>;

  return (
    <div className="editor-container animate-fade-in">
      <button onClick={() => navigate(-1)} className="btn-secondary back-btn">
        <ArrowLeft size={16} /> Back
      </button>
      
      <div className="glass-card">
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.75rem' }}>
          {isEditing ? 'Edit Post' : 'Create New Post'}
        </h2>
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Title</label>
            <input 
              type="text" 
              className="input-field editor-title-input" 
              placeholder="Give your post a brilliant title"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              required 
            />
          </div>
          
          <div className="input-group">
            <label className="input-label">Hero Image (Optional)</label>
            <div className="image-upload-wrapper">
              <label htmlFor="imageUpload" className="btn-secondary image-upload-btn">
                <ImageIcon size={18} /> Choose Image
              </label>
              <input 
                type="file" 
                id="imageUpload" 
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
            </div>
            {formData.imageUrl && (
              <div className="image-preview" style={{ marginTop: '1rem', borderRadius: '8px', overflow: 'hidden', height: '200px' }}>
                <img 
                  src={formData.imageUrl.startsWith('blob:') ? formData.imageUrl : `http://localhost:5000${formData.imageUrl}`} 
                  alt="Preview" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              </div>
            )}
          </div>
          
          <div className="input-group" style={{ flexGrow: 1 }}>
            <label className="input-label">Content</label>
            <textarea 
              className="input-field editor-textarea" 
              placeholder="Write your story..."
              value={formData.content}
              onChange={e => setFormData({ ...formData, content: e.target.value })}
              required 
            />
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="submit" className="btn-primary" disabled={saving}>
              <Save size={18} /> {saving ? 'Saving...' : 'Publish changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Editor;
