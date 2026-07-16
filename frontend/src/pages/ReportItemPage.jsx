import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useToast } from '../context/ToastContext';
import { FilePlus, MapPin, Calendar, HelpCircle, DollarSign, Image } from 'lucide-react';

export default function ReportItemPage() {
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [reportType, setReportType] = useState('lost'); // lost or found
  const [loadingCats, setLoadingCats] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields State
  const [form, setForm] = useState({
    itemName: '',
    categoryId: '',
    description: '',
    brand: '',
    color: '',
    date: '',
    location: '',
    rewardAmount: '',
    contactDetails: '',
    imageUrls: ''
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get('/api/categories');
        setCategories(response.data || []);
        if (response.data.length > 0) {
          setForm((f) => ({ ...f, categoryId: response.data[0].id }));
        }
      } catch (err) {
        showError('Could not load categories list.');
      } finally {
        setLoadingCats(false);
      }
    };
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.itemName || !form.categoryId || !form.date || !form.location || !form.contactDetails) {
      showError('Please populate all mandatory fields marked (*).');
      return;
    }

    setSubmitting(true);
    try {
      // Split comma separated image URLs
      const imagesList = form.imageUrls.trim()
        ? form.imageUrls.split(',').map((url) => url.trim()).filter((url) => url.length > 0)
        : [];

      if (reportType === 'lost') {
        const payload = {
          itemName: form.itemName,
          categoryId: parseInt(form.categoryId),
          description: form.description,
          brand: form.brand,
          color: form.color,
          dateLost: form.date,
          locationLost: form.location,
          rewardAmount: form.rewardAmount ? parseFloat(form.rewardAmount) : null,
          contactDetails: form.contactDetails,
          imageUrls: imagesList
        };
        await axios.post('/api/lost-items', payload);
        showSuccess('Lost item reported successfully! Awaiting admin approval.');
      } else {
        const payload = {
          itemName: form.itemName,
          categoryId: parseInt(form.categoryId),
          description: form.description,
          brand: form.brand,
          color: form.color,
          dateFound: form.date,
          foundLocation: form.location,
          contactDetails: form.contactDetails,
          imageUrls: imagesList
        };
        await axios.post('/api/found-items', payload);
        showSuccess('Found item cataloged successfully! Awaiting admin approval.');
      }

      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit report. Verify fields are valid.';
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem 0' }}>
      <div className="card glass animate-slide-up" style={{
        width: '100%',
        maxWidth: '650px',
        padding: '2.5rem 2rem',
        boxShadow: 'var(--shadow-premium)',
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem'
      }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <FilePlus style={{ color: 'hsl(var(--primary))' }} /> File Item Report Wizard
          </h2>
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Enter details about the lost property or item you found below.
          </p>
        </div>

        {/* Wizard type selectors */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <button
            type="button"
            onClick={() => setReportType('lost')}
            className={`btn ${reportType === 'lost' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.8rem', borderRadius: 'var(--radius)', fontWeight: 700 }}
          >
            I Lost Something 🔍
          </button>
          <button
            type="button"
            onClick={() => setReportType('found')}
            className={`btn ${reportType === 'found' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.8rem', borderRadius: 'var(--radius)', fontWeight: 700 }}
          >
            I Found Something 📦
          </button>
        </div>

        {/* Main report form */}
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          
          {/* Item Name */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Item Name *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Matte Black iPhone 14 Pro Max"
              required
              value={form.itemName}
              onChange={(e) => setForm({ ...form, itemName: e.target.value })}
            />
          </div>

          {/* Category Select */}
          <div className="form-group">
            <label className="form-label">Category *</label>
            {loadingCats ? (
              <select className="form-control" disabled><option>Loading...</option></select>
            ) : (
              <select
                className="form-control"
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            )}
          </div>

          {/* Date Picker */}
          <div className="form-group">
            <label className="form-label">{reportType === 'lost' ? 'Date Lost *' : 'Date Found *'}</label>
            <input
              type="date"
              className="form-control"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>

          {/* Brand */}
          <div className="form-group">
            <label className="form-label">Brand</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Apple, Sony (or Generic)"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
            />
          </div>

          {/* Color */}
          <div className="form-group">
            <label className="form-label">Color</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Space Gray, Silver"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
            />
          </div>

          {/* Location */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">{reportType === 'lost' ? 'Location Lost *' : 'Location Found *'}</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-control"
                placeholder={reportType === 'lost' ? 'e.g. Seat 4B, Central Subway Line' : 'e.g. Central Park playground benches'}
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                style={{ paddingLeft: '2.5rem' }}
              />
              <MapPin size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'hsl(var(--muted-foreground))' }} />
            </div>
          </div>

          {/* Reward Amount (Lost only) */}
          {reportType === 'lost' && (
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Reward Offered ($ - Optional)</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  placeholder="e.g. 50"
                  value={form.rewardAmount}
                  onChange={(e) => setForm({ ...form, rewardAmount: e.target.value })}
                  style={{ paddingLeft: '2.5rem' }}
                />
                <DollarSign size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'hsl(var(--success))' }} />
              </div>
            </div>
          )}

          {/* Image Upload URLs */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Attach Image URLs (Optional, comma-separated)</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-control"
                placeholder="https://example.com/item1.jpg, https://example.com/item2.jpg"
                value={form.imageUrls}
                onChange={(e) => setForm({ ...form, imageUrls: e.target.value })}
                style={{ paddingLeft: '2.5rem' }}
              />
              <Image size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'hsl(var(--muted-foreground))' }} />
            </div>
          </div>

          {/* Description */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              rows="4"
              placeholder="Describe serial numbers, scratches, lock screens, keychains, contents inside bags, or details helping identify your item..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            ></textarea>
          </div>

          {/* Contact Details */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Secure Contact Information *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Call Marcus at +1-555-0988, or email m@retraced.com"
              required
              value={form.contactDetails}
              onChange={(e) => setForm({ ...form, contactDetails: e.target.value })}
            />
            <span style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))' }}>
              This contact information is displayed only when a claim request is approved, keeping details safe.
            </span>
          </div>

          {/* Submit */}
          <button type="submit" disabled={submitting} className="btn btn-primary" style={{ gridColumn: '1 / -1', marginTop: '1rem', padding: '0.9rem' }}>
            {submitting ? 'Submitting Report...' : 'File Report Awaiting Verification'}
          </button>

        </form>
      </div>
    </div>
  );
}
