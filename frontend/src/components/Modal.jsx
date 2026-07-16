import React from 'react';
import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'between',
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid hsl(var(--border))'
        }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, flex: 1 }}>{title}</h2>
          <button 
            onClick={onClose}
            className="btn btn-secondary" 
            style={{ padding: '0.35rem', borderRadius: '0.4rem', border: 'none' }}
          >
            <X size={18} />
          </button>
        </div>
        <div style={{ padding: '1.5rem' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
