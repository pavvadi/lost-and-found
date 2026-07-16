import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, MapPin, Calendar, Smartphone, Wallet, Briefcase, Laptop, Key, Eye, AlertCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function LandingPage() {
  const [recentLost, setRecentLost] = useState([]);
  const [recentFound, setRecentFound] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [feedback, setFeedback] = useState({ name: '', email: '', message: '' });
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecentItems = async () => {
      try {
        // Fetch up to 3 approved lost/found items for features
        const [lostRes, foundRes] = await Promise.all([
          axios.get('/api/lost-items?size=3&status=APPROVED'),
          axios.get('/api/found-items?size=3&status=APPROVED')
        ]);
        setRecentLost(lostRes.data.content || []);
        setRecentFound(foundRes.data.content || []);
      } catch (err) {
        console.error('Failed to load landing page records', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecentItems();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?name=${encodeURIComponent(searchTerm)}`);
    } else {
      navigate('/search');
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedback.message.trim()) return;

    setFeedbackSubmitting(true);
    try {
      await axios.post('/api/feedback', feedback);
      showSuccess('Thank you for your feedback!');
      setFeedback({ name: '', email: '', message: '' });
    } catch (err) {
      showError('Failed to submit message. Please try again.');
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem', paddingBottom: '3rem' }}>
      
      {/* Hero Header */}
      <section className="glass" style={{
        padding: '5rem 2rem',
        borderRadius: 'var(--radius)',
        textAlign: 'center',
        background: 'linear-gradient(135deg, hsl(var(--primary) / 0.1) 0%, hsl(var(--background)) 100%)',
        border: '1px solid hsl(var(--border) / 0.5)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.5rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative ambient background lights */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          backgroundColor: 'hsl(var(--primary) / 0.15)',
          filter: 'blur(50px)'
        }}></div>

        <h1 style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1.1, maxWidth: '800px' }}>
          Lost it? Found it? <br />
          <span style={{ background: 'linear-gradient(to right, hsl(var(--primary)), #00d2ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Let's get it back.
          </span>
        </h1>
        
        <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '1.1rem', maxWidth: '600px' }}>
          Retraced is a production-ready portal helping communities catalog lost belongings, suggest automated matches, and securely claim recovered items.
        </p>

        {/* Quick Search Input */}
        <form onSubmit={handleSearchSubmit} style={{
          display: 'flex',
          backgroundColor: 'hsl(var(--card))',
          padding: '0.4rem',
          borderRadius: 'calc(var(--radius) * 1.5)',
          width: '100%',
          maxWidth: '550px',
          border: '1px solid hsl(var(--border))',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <input 
            type="text" 
            placeholder="Search keys, wallets, phones, bags..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              padding: '0.5rem 1rem',
              backgroundColor: 'transparent',
              color: 'hsl(var(--foreground))',
              outline: 'none',
              fontSize: '1rem',
              fontFamily: 'var(--font-sans)'
            }}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.25rem', borderRadius: 'var(--radius)' }}>
            <Search size={18} /> Search
          </button>
        </form>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <Link to="/search" className="btn btn-secondary">Browse All Items</Link>
          <Link to="/report" className="btn btn-primary">File a Report</Link>
        </div>
      </section>

      {/* Numerical Stats Grid */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Our Community Stats</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.5rem',
          gridAutoRows: '1fr'
        }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'hsl(var(--primary))' }}>920+</span>
            <span style={{ fontSize: '0.9rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Total Items Cataloged</span>
          </div>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'hsl(var(--success))' }}>680+</span>
            <span style={{ fontSize: '0.9rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Returned to Owners</span>
          </div>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'hsl(var(--warning))' }}>98%</span>
            <span style={{ fontSize: '0.9rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Match Success Rate</span>
          </div>
        </div>
      </section>

      {/* Featured Items lists (Lost vs Found) */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem' }}>
        
        {/* Recent Lost items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Featured Lost Items</h2>
            <Link to="/search?type=lost" style={{ fontSize: '0.85rem', color: 'hsl(var(--primary))', fontWeight: 600 }}>View All &rarr;</Link>
          </div>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}><div className="spinner"></div></div>
          ) : recentLost.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'hsl(var(--muted-foreground))' }}>No lost items reported recently.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {recentLost.map((item) => (
                <Link to={`/lost-item/${item.id}`} key={item.id} className="card card-hover" style={{ display: 'flex', gap: '1rem', padding: '1rem' }}>
                  <img 
                    src={item.imageUrls?.[0] || 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=150'} 
                    alt={item.itemName} 
                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '0.5rem' }} 
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
                    <div>
                      <h4 style={{ fontWeight: 700, fontSize: '1rem' }}>{item.itemName}</h4>
                      <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>{item.category.name}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><MapPin size={12} /> {item.locationLost}</span>
                      <span className="badge badge-pending">Lost</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Found items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Featured Found Items</h2>
            <Link to="/search?type=found" style={{ fontSize: '0.85rem', color: 'hsl(var(--primary))', fontWeight: 600 }}>View All &rarr;</Link>
          </div>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}><div className="spinner"></div></div>
          ) : recentFound.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'hsl(var(--muted-foreground))' }}>No found items cataloged recently.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {recentFound.map((item) => (
                <Link to={`/found-item/${item.id}`} key={item.id} className="card card-hover" style={{ display: 'flex', gap: '1rem', padding: '1rem' }}>
                  <img 
                    src={item.imageUrls?.[0] || 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=150'} 
                    alt={item.itemName} 
                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '0.5rem' }} 
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
                    <div>
                      <h4 style={{ fontWeight: 700, fontSize: '1rem' }}>{item.itemName}</h4>
                      <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>{item.category.name}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><MapPin size={12} /> {item.foundLocation}</span>
                      <span className="badge badge-success">Found</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials section */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Success Stories</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2rem'
        }}>
          <div className="card glass" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>💬</span>
            <p style={{ fontStyle: 'italic', fontSize: '0.95rem', color: 'hsl(var(--foreground))' }}>
              "I lost my designer briefcase in the subway containing my passport. Within 24 hours of reporting here, the finder mapped it, sent me matching details, and I approved the claim. Incredible service!"
            </p>
            <div>
              <h5 style={{ fontWeight: 700 }}>Marcus Vance</h5>
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Laptops & Briefcases</span>
            </div>
          </div>
          
          <div className="card glass" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>💬</span>
            <p style={{ fontStyle: 'italic', fontSize: '0.95rem', color: 'hsl(var(--foreground))' }}>
              "Found a set of Audi keys in the central park. Posted it here, and the match maker suggestions linked it to an active lost report instantly. The owner proved ownership, and I returned it the same day."
            </p>
            <div>
              <h5 style={{ fontWeight: 700 }}>Sarah Jenkins</h5>
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Keys & Accessories</span>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Feedback */}
      <section id="contact" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem' }}>Need Help or Have Feedback?</h2>
          <p style={{ color: 'hsl(var(--muted-foreground))', marginBottom: '1.5rem' }}>
            Our team is always looking to improve Retraced. Drop us a note if you run into any issues, have suggestions for new features, or just want to tell us about your experience!
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem' }}>
            <span>📧 support@retracedportal.com</span>
            <span>📞 +1 (800) RETRACED</span>
          </div>
        </div>

        <form onSubmit={handleFeedbackSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Send Us a Message</h3>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Your name"
              value={feedback.name}
              onChange={(e) => setFeedback({ ...feedback, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              className="form-control" 
              placeholder="name@example.com"
              value={feedback.email}
              onChange={(e) => setFeedback({ ...feedback, email: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Message</label>
            <textarea 
              rows="4" 
              className="form-control" 
              placeholder="Write your suggestions here..."
              required
              value={feedback.message}
              onChange={(e) => setFeedback({ ...feedback, message: e.target.value })}
            ></textarea>
          </div>
          <button type="submit" disabled={feedbackSubmitting} className="btn btn-primary" style={{ width: '100%' }}>
            {feedbackSubmitting ? 'Sending...' : 'Submit Message'}
          </button>
        </form>
      </section>

    </div>
  );
}
