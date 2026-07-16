import React, { useState } from 'react';

export default function ImageGallery({ images }) {
  const defaultPlaceholder = 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=600&auto=format&fit=crop';
  
  if (!images || images.length === 0) {
    return (
      <div style={{
        width: '100%',
        aspectRatio: '16/10',
        borderRadius: 'var(--radius)',
        backgroundColor: 'hsl(var(--muted))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'hsl(var(--muted-foreground))',
        border: '1px solid hsl(var(--border))'
      }}>
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '2.5rem' }}>🖼️</span>
          <div style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>No images uploaded</div>
        </div>
      </div>
    );
  }

  const [activeImage, setActiveImage] = useState(images[0]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      <div style={{
        width: '100%',
        aspectRatio: '16/10',
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
        border: '1px solid hsl(var(--border))',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <img 
          src={activeImage.startsWith('http') ? activeImage : activeImage} 
          alt="Item Preview" 
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            e.target.src = defaultPlaceholder;
          }}
        />
      </div>

      {images.length > 1 && (
        <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveImage(img)}
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '0.5rem',
                overflow: 'hidden',
                border: activeImage === img ? '2px solid hsl(var(--primary))' : '1px solid hsl(var(--border))',
                cursor: 'pointer',
                padding: 0,
                flexShrink: 0
              }}
            >
              <img 
                src={img} 
                alt={`Thumbnail ${idx + 1}`} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  e.target.src = defaultPlaceholder;
                }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
