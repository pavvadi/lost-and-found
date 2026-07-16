import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ImageGallery from '../components/ImageGallery';
import Modal from '../components/Modal';
import { MapPin, Calendar, Tag, Shield, MessageSquare, Send, CheckCircle, Share2, PlusCircle } from 'lucide-react';

export default function ItemDetailsPage() {
  const { id } = useParams();
  const routerLocation = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showSuccess, showError } = useToast();

  const isLostType = routerLocation.pathname.includes('/lost-item/');
  const [item, setItem] = useState(null);
  const [qrCode, setQrCode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState([]);
  
  // Claim Modal states
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [proofDescription, setProofDescription] = useState('');
  const [proofImages, setProofImages] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);

  const fetchItemDetails = async () => {
    setLoading(true);
    try {
      const apiPath = isLostType ? `/api/lost-items/${id}` : `/api/found-items/${id}`;
      const [itemRes, qrRes] = await Promise.all([
        axios.get(apiPath),
        axios.get(`${apiPath}/qr`)
      ]);
      setItem(itemRes.data);
      setQrCode(qrRes.data.qrCode);

      // If it is a lost item reported by the current user, fetch match suggestions
      if (isLostType && isAuthenticated && itemRes.data.user.id === user.id) {
        const suggsRes = await axios.get(`/api/lost-items/${id}/suggestions`);
        setSuggestions(suggsRes.data || []);
      }
    } catch (err) {
      console.error('Failed to load item detail info', err);
      showError('Report not found or database link broken.');
      navigate('/search');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItemDetails();
  }, [id, isLostType, isAuthenticated]);

  const handleStartChat = async () => {
    if (!isAuthenticated) {
      showError('Please login to message users.');
      navigate('/login');
      return;
    }
    // Start chat by redirecting to Chat page with query parameter
    navigate(`/chat?partnerId=${item.user.id}`);
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    if (!proofDescription.trim()) return;

    setSubmittingClaim(true);
    try {
      const urls = proofImages.trim() ? [proofImages] : [];
      await axios.post('/api/claims', {
        foundItemId: item.id,
        proofDescription,
        imageUrls: urls
      });
      showSuccess('Claim submitted successfully! The owner will review it.');
      setShowClaimModal(false);
      setProofDescription('');
      setProofImages('');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit claim request.';
      showError(msg);
    } finally {
      setSubmittingClaim(false);
    }
  };

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}><div className="spinner"></div></div>;
  }

  if (!item) return null;

  const isOwner = isAuthenticated && user.id === item.user.id;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      
      {/* Detail Page Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem', alignItems: 'start' }}>
        
        {/* Left Side: Images */}
        <div>
          <ImageGallery images={item.imageUrls} />
        </div>

        {/* Right Side: Information Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <span className={`badge badge-${isLostType ? 'pending' : 'success'}`} style={{ marginBottom: '0.5rem' }}>
              {isLostType ? 'Lost Report' : 'Found Report'}
            </span>
            <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>{item.itemName}</h1>
            <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem' }}>Status: <strong>{item.status.replace('_', ' ')}</strong></p>
          </div>

          <div className="card glass" style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
            padding: '1.25rem',
            border: '1px solid hsl(var(--border))'
          }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Category</span>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Tag size={14} /> {item.category.name}
              </div>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Color</span>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{item.color || 'Unspecified'}</div>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Brand</span>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{item.brand || 'Generic'}</div>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>{isLostType ? 'Date Lost' : 'Date Found'}</span>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Calendar size={14} /> {isLostType ? new Date(item.dateLost).toLocaleDateString() : new Date(item.dateFound).toLocaleDateString()}
              </div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>{isLostType ? 'Location Lost' : 'Location Found'}</span>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <MapPin size={14} /> {isLostType ? item.locationLost : item.foundLocation}
              </div>
            </div>
            {isLostType && item.rewardAmount > 0 && (
              <div style={{ gridColumn: '1 / -1' }}>
                <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Offered Reward</span>
                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'hsl(var(--success))' }}>${item.rewardAmount}</div>
              </div>
            )}
          </div>

          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Description</h3>
            <p style={{ color: 'hsl(var(--foreground))', fontSize: '0.95rem', lineHeight: 1.6 }}>{item.description || 'No description provided.'}</p>
          </div>

          {/* Action Row panel */}
          <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid hsl(var(--border))', paddingTop: '1.5rem', flexWrap: 'wrap' }}>
            
            {!isOwner && (
              <button onClick={handleStartChat} className="btn btn-secondary">
                <MessageSquare size={16} /> Contact Reporter
              </button>
            )}

            {!isLostType && !isOwner && item.status === 'APPROVED' && (
              <button onClick={() => setShowClaimModal(true)} className="btn btn-primary">
                <Shield size={16} /> Claim This Item
              </button>
            )}

            {isOwner && (
              <Link to="/dashboard" className="btn btn-primary">
                Manage My Reports
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Share / QR Code and Suggestions section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '3rem', borderTop: '1px solid hsl(var(--border))', paddingTop: '3rem' }}>
        
        {/* QR Code */}
        {qrCode && (
          <div className="card glass" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '1rem', padding: '2rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Scan QR to Share</h3>
            <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Scan this QR code with a mobile device to open this report page instantly.</p>
            <img src={qrCode} alt="Item QR Code" style={{ width: '150px', height: '150px', border: '1px solid hsl(var(--border))', borderRadius: '0.5rem' }} />
          </div>
        )}

        {/* Dynamic Matches/Suggestions */}
        {isLostType && isOwner && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 750 }}>Suggestions matching your lost report</h3>
            <p style={{ fontSize: '0.85rem', color: 'hsl(var(--muted-foreground))' }}>
              We analyzed reported found records matching this item's category, brand, and color attributes:
            </p>

            {suggestions.length === 0 ? (
              <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem', borderStyle: 'dashed' }}>
                <span style={{ fontSize: '1.5rem' }}>🔎</span>
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '0.9rem' }}>No Suggestions Yet</h4>
                  <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>When someone reports a matching found item, we will notify you immediately.</p>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {suggestions.map((sug) => (
                  <Link to={`/found-item/${sug.id}`} key={sug.id} className="card card-hover" style={{ display: 'flex', gap: '1rem', padding: '0.75rem' }}>
                    <img src={sug.imageUrls?.[0] || 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=150'} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '0.3rem' }} alt="" />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontWeight: 700, fontSize: '0.9rem' }}>{sug.itemName}</h4>
                      <div style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))', display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                        <span>📍 {sug.locationLost}</span>
                        <span>📅 {new Date(sug.dateLost).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Claim Modal Overlay */}
      <Modal isOpen={showClaimModal} onClose={() => setShowClaimModal(false)} title={`Claim: ${item.itemName}`}>
        <form onSubmit={handleClaimSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label">Proof of Ownership</label>
            <textarea
              className="form-control"
              rows="4"
              placeholder="Describe unique characteristics, scratches, passwords, purchase invoices, serial numbers, or exactly where you lost it..."
              required
              value={proofDescription}
              onChange={(e) => setProofDescription(e.target.value)}
            ></textarea>
          </div>

          <div className="form-group">
            <label className="form-label">Supporting Document / Proof Image URL (Optional)</label>
            <input
              type="url"
              className="form-control"
              placeholder="https://example.com/invoice.jpg"
              value={proofImages}
              onChange={(e) => setProofImages(e.target.value)}
            />
          </div>

          <button type="submit" disabled={submittingClaim} className="btn btn-primary" style={{ width: '100%' }}>
            {submittingClaim ? 'Submitting Claim...' : 'Submit Claim Request'}
          </button>
        </form>
      </Modal>

    </div>
  );
}
