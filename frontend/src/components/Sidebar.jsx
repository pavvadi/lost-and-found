import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Search, LayoutDashboard, MessageSquare, ShieldAlert, FileText, Settings } from 'lucide-react';

export default function Sidebar({ isOpen }) {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="glass" style={{
      position: 'fixed',
      top: '64px',
      left: 0,
      bottom: 0,
      width: '260px',
      transform: isOpen ? 'translateX(0)' : 'translateX(-260px)',
      transition: 'transform var(--transition-normal)',
      zIndex: 999,
      borderRight: '1px solid hsl(var(--border) / 0.4)',
      padding: '2rem 1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
      overflowY: 'auto'
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <h3 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'hsl(var(--muted-foreground))', letterSpacing: '0.1em', fontWeight: 700, paddingLeft: '0.75rem' }}>
          Portal Navigation
        </h3>
        
        <Link 
          to="/" 
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.8rem 1rem',
            borderRadius: 'var(--radius)',
            fontSize: '0.95rem',
            fontWeight: 500,
            backgroundColor: isActive('/') ? 'hsl(var(--primary) / 0.1)' : 'transparent',
            color: isActive('/') ? 'hsl(var(--primary))' : 'hsl(var(--foreground))'
          }}
          className="btn-secondary"
        >
          <Home size={18} /> Home Page
        </Link>

        <Link 
          to="/search" 
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.8rem 1rem',
            borderRadius: 'var(--radius)',
            fontSize: '0.95rem',
            fontWeight: 500,
            backgroundColor: isActive('/search') ? 'hsl(var(--primary) / 0.1)' : 'transparent',
            color: isActive('/search') ? 'hsl(var(--primary))' : 'hsl(var(--foreground))'
          }}
          className="btn-secondary"
        >
          <Search size={18} /> Search Reports
        </Link>
      </div>

      {isAuthenticated && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <h3 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'hsl(var(--muted-foreground))', letterSpacing: '0.1em', fontWeight: 700, paddingLeft: '0.75rem' }}>
            User Workspace
          </h3>

          <Link 
            to="/dashboard" 
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.8rem 1rem',
              borderRadius: 'var(--radius)',
              fontSize: '0.95rem',
              fontWeight: 500,
              backgroundColor: isActive('/dashboard') ? 'hsl(var(--primary) / 0.1)' : 'transparent',
              color: isActive('/dashboard') ? 'hsl(var(--primary))' : 'hsl(var(--foreground))'
            }}
            className="btn-secondary"
          >
            <LayoutDashboard size={18} /> User Dashboard
          </Link>

          <Link 
            to="/chat" 
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.8rem 1rem',
              borderRadius: 'var(--radius)',
              fontSize: '0.95rem',
              fontWeight: 500,
              backgroundColor: isActive('/chat') ? 'hsl(var(--primary) / 0.1)' : 'transparent',
              color: isActive('/chat') ? 'hsl(var(--primary))' : 'hsl(var(--foreground))'
            }}
            className="btn-secondary"
          >
            <MessageSquare size={18} /> Inbox Chats
          </Link>
        </div>
      )}

      {isAdmin && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <h3 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'hsl(var(--muted-foreground))', letterSpacing: '0.1em', fontWeight: 700, paddingLeft: '0.75rem' }}>
            Admin Console
          </h3>

          <Link 
            to="/admin" 
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.8rem 1rem',
              borderRadius: 'var(--radius)',
              fontSize: '0.95rem',
              fontWeight: 500,
              backgroundColor: isActive('/admin') ? 'hsl(var(--primary) / 0.1)' : 'transparent',
              color: isActive('/admin') ? 'hsl(var(--primary))' : 'hsl(var(--foreground))'
            }}
            className="btn-secondary"
          >
            <ShieldAlert size={18} /> Admin Dashboard
          </Link>
        </div>
      )}
      
      {isAuthenticated && (
        <div style={{ marginTop: 'auto', padding: '1rem', borderTop: '1px solid hsl(var(--border))', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: 'hsl(var(--primary) / 0.2)',
            color: 'hsl(var(--primary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '0.95rem'
          }}>
            {user.fullName.charAt(0)}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.fullName}</div>
            <div style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.role === 'ROLE_ADMIN' ? 'Administrator' : 'Standard User'}</div>
          </div>
        </div>
      )}
    </aside>
  );
}
