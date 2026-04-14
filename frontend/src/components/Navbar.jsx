import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PenTool, LogOut, User, LayoutDashboard, Home as HomeIcon } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container nav-content">
        <Link to="/" className="nav-brand">
          <PenTool className="brand-icon" />
          <span>Blog</span>
        </Link>
        <div className="nav-links">
          <Link to="/" className="nav-item" style={{ marginRight: '0.5rem' }}>
            <HomeIcon size={18} /> Home
          </Link>
          {token ? (
            <>
              <span className="welcome-text">Hi, {user?.username}</span>
              <Link to="/dashboard" className="nav-item">
                <LayoutDashboard size={18} /> Dashboard
              </Link>
              <Link to="/create" className="btn-primary" style={{ padding: '0.5rem 1rem' }}>
                Create Post
              </Link>
              <button onClick={handleLogout} className="btn-secondary" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-item">Login</Link>
              <Link to="/register" className="btn-primary" style={{ padding: '0.5rem 1rem' }}>Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
