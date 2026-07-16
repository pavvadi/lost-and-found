import React from 'react';

export default function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid hsl(var(--border) / 0.4)',
      backgroundColor: 'hsl(var(--card))',
      color: 'hsl(var(--muted-foreground))',
      padding: '2rem',
      textAlign: 'center',
      fontSize: '0.85rem',
      zIndex: 50
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div>
          &copy; {new Date().getFullYear()} <strong>Retraced Inc.</strong> - Lost and Found Portal. All rights reserved.
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', fontSize: '0.8rem' }}>
          <a href="#" style={{ textDecoration: 'underline' }}>Privacy Policy</a>
          <a href="#" style={{ textDecoration: 'underline' }}>Terms of Service</a>
          <a href="#" style={{ textDecoration: 'underline' }}>Contact Support</a>
        </div>
      </div>
    </footer>
  );
}
