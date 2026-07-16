import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Bell, LogOut, User, PlusCircle, Search, Menu } from 'lucide-react';
import axios from 'axios';

export default function Navbar({ onToggleSidebar }) {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchUnreadCount = async () => {
      try {
        const response = await axios.get('/api/notifications/unread-count');
        setUnreadCount(response.data.unreadCount || 0);
      } catch (err) {
        console.error('Failed to load unread notification counts');
      }
    };
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 20000); // Check every 20s
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="glass" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 2rem',
      zIndex: 1000,
      borderBottom: '1px solid hsl(var(--border) / 0.4)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={onToggleSidebar}
          className="btn btn-secondary"
          style={{ padding: '0.4rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center' }}
        >
          <Menu size={20} />
        </button>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, fontSize: '1.25rem' }}>
          <span style={{ fontSize: '1.6rem' }}>🔍</span>
          <span style={{ background: 'linear-gradient(to right, hsl(var(--primary)), #00d2ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Retraced
          </span>
        </Link>
      </div>

      <nav style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <Link to="/search" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', borderRadius: '0.75rem', fontSize: '0.85rem' }}>
          <Search size={16} /> Search
        </Link>

        {isAuthenticated && (
          <Link to="/report" className="btn btn-primary" style={{ padding: '0.5rem 1rem', borderRadius: '0.75rem', fontSize: '0.85rem' }}>
            <PlusCircle size={16} /> Report Item
          </Link>
        )}

        <button onClick={toggleTheme} className="btn btn-secondary" style={{ padding: '0.5rem', borderRadius: '0.5rem' }}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {isAuthenticated ? (
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Link to="/dashboard" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Bell size={20} style={{ color: 'hsl(var(--foreground))' }} />
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '-6px',
                    right: '-6px',
                    backgroundColor: 'hsl(var(--destructive))',
                    color: 'white',
                    fontSize: '10px',
                    fontWeight: 750,
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {unreadCount}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="btn btn-secondary"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.4rem 0.8rem',
                  borderRadius: '0.75rem',
                  fontSize: '0.85rem'
                }}
              >
                <User size={16} />
                <span style={{ maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.fullName.split(' ')[0]}
                </span>
              </button>
            </div>

            {showDropdown && (
              <div className="glass" style={{
                position: 'absolute',
                top: '48px',
                right: 0,
                width: '200px',
                borderRadius: 'var(--radius)',
                padding: '0.5rem',
                boxShadow: 'var(--shadow-lg)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.25rem',
                border: '1px solid hsl(var(--border))'
              }}>
                <Link
                  to="/dashboard"
                  onClick={() => setShowDropdown(false)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 0.8rem', borderRadius: 'calc(var(--radius) - 0.5rem)', fontSize: '0.9rem' }}
                  className="btn-secondary"
                >
                  <User size={16} /> Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 0.8rem', borderRadius: 'calc(var(--radius) - 0.5rem)', fontSize: '0.9rem', width: '100%', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left', color: 'hsl(var(--destructive))' }}
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', borderRadius: '0.75rem', fontSize: '0.85rem' }}>
              Login
            </Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '0.5rem 1rem', borderRadius: '0.75rem', fontSize: '0.85rem' }}>
              Sign Up
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
