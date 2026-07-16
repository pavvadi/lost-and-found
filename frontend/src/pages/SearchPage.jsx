import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, MapPin, Calendar, LayoutGrid, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

export default function SearchPage() {
  const routerLocation = useLocation();
  
  // Helper to parse search query parameters
  const getQueryParam = (param) => {
    return new URLSearchParams(routerLocation.search).get(param) || '';
  };

  const [activeType, setActiveType] = useState('lost'); // lost, found
  const [categories, setCategories] = useState([]);
  
  // Advanced filters state
  const [filters, setFilters] = useState({
    name: getQueryParam('name'),
    categoryId: '',
    brand: '',
    color: '',
    location: '',
    date: '',
    status: ''
  });

  const [showFilters, setShowFilters] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination & Sorting state
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize] = useState(9);
  const [sortField, setSortField] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');

  // Sync search query parameter from URL
  useEffect(() => {
    const urlName = getQueryParam('name');
    if (urlName) {
      setFilters((f) => ({ ...f, name: urlName }));
    }
  }, [routerLocation.search]);

  // Load categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get('/api/categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Failed to load categories');
      }
    };
    fetchCategories();
  }, []);

  // Fetch reports on filter, page, sort or type change
  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const endpoint = activeType === 'lost' ? '/api/lost-items' : '/api/found-items';
        const params = {
          page: currentPage,
          size: pageSize,
          sort: `${sortField},${sortDir}`,
          name: filters.name || undefined,
          categoryId: filters.categoryId || undefined,
          brand: filters.brand || undefined,
          color: filters.color || undefined,
          location: filters.location || undefined,
          date: filters.date || undefined,
          status: filters.status || undefined
        };

        const response = await axios.get(endpoint, { params });
        setItems(response.data.content || []);
        setTotalPages(response.data.totalPages || 0);
      } catch (err) {
        console.error('Failed to load search results', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [activeType, filters, currentPage, sortField, sortDir]);

  const handleResetFilters = () => {
    setFilters({
      name: '',
      categoryId: '',
      brand: '',
      color: '',
      location: '',
      date: '',
      status: ''
    });
    setCurrentPage(0);
  };

  const handleFilterChange = (field, val) => {
    setFilters((prev) => ({ ...prev, [field]: val }));
    setCurrentPage(0); // Reset page on filter edit
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Search Title Bar */}
      <div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Explore Reports Directory</h1>
        <p style={{ color: 'hsl(var(--muted-foreground))' }}>Browse lost properties and reported found items from the database registry.</p>
      </div>

      {/* Main Bar Search & Switchers */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Type Switcher */}
        <div style={{ display: 'flex', backgroundColor: 'hsl(var(--secondary))', padding: '0.25rem', borderRadius: 'calc(var(--radius) - 0.25rem)', border: '1px solid hsl(var(--border))' }}>
          <button 
            onClick={() => { setActiveType('lost'); handleResetFilters(); }}
            style={{
              padding: '0.5rem 1.25rem',
              borderRadius: 'calc(var(--radius) - 0.5rem)',
              border: 'none',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
              backgroundColor: activeType === 'lost' ? 'hsl(var(--card))' : 'transparent',
              color: activeType === 'lost' ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
              boxShadow: activeType === 'lost' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Lost Items
          </button>
          <button 
            onClick={() => { setActiveType('found'); handleResetFilters(); }}
            style={{
              padding: '0.5rem 1.25rem',
              borderRadius: 'calc(var(--radius) - 0.5rem)',
              border: 'none',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
              backgroundColor: activeType === 'found' ? 'hsl(var(--card))' : 'transparent',
              color: activeType === 'found' ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
              boxShadow: activeType === 'found' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Found Items
          </button>
        </div>

        {/* Text Keyword Search and Advanced Filter Toggle */}
        <div style={{ display: 'flex', gap: '0.75rem', flex: 1, maxWidth: '500px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <input 
              type="text" 
              className="form-control"
              placeholder={`Search in reported ${activeType} items...`}
              value={filters.name}
              onChange={(e) => handleFilterChange('name', e.target.value)}
              style={{ paddingLeft: '2.5rem' }}
            />
            <Search size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'hsl(var(--muted-foreground))' }} />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)} 
            className={`btn ${showFilters ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius)', fontSize: '0.85rem' }}
          >
            <Filter size={16} /> Filters
          </button>
        </div>
      </div>

      {/* Advanced Collapsible Filter Panel */}
      {showFilters && (
        <div className="card glass animate-slide-up" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.25rem',
          padding: '1.5rem',
          border: '1px solid hsl(var(--border))'
        }}>
          {/* Category */}
          <div className="form-group">
            <label className="form-label">Category</label>
            <select 
              className="form-control"
              value={filters.categoryId}
              onChange={(e) => handleFilterChange('categoryId', e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Brand */}
          <div className="form-group">
            <label className="form-label">Brand</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Apple, Nike" 
              value={filters.brand}
              onChange={(e) => handleFilterChange('brand', e.target.value)}
            />
          </div>

          {/* Color */}
          <div className="form-group">
            <label className="form-label">Color</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Black, Silver" 
              value={filters.color}
              onChange={(e) => handleFilterChange('color', e.target.value)}
            />
          </div>

          {/* Location */}
          <div className="form-group">
            <label className="form-label">{activeType === 'lost' ? 'Location Lost' : 'Location Found'}</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Central Subway" 
              value={filters.location}
              onChange={(e) => handleFilterChange('location', e.target.value)}
            />
          </div>

          {/* Date */}
          <div className="form-group">
            <label className="form-label">{activeType === 'lost' ? 'Lost After' : 'Found After'}</label>
            <input 
              type="date" 
              className="form-control" 
              value={filters.date}
              onChange={(e) => handleFilterChange('date', e.target.value)}
            />
          </div>

          {/* Status */}
          <div className="form-group">
            <label className="form-label">Status</label>
            <select 
              className="form-control"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="APPROVED">Active Listing</option>
              <option value={activeType === 'lost' ? 'RECOVERED' : 'RETURNED'}>{activeType === 'lost' ? 'Recovered' : 'Returned'}</option>
            </select>
          </div>

          {/* Action Row */}
          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button onClick={handleResetFilters} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
              <RotateCcw size={14} /> Reset Filters
            </button>
          </div>
        </div>
      )}

      {/* Sorting panel */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'hsl(var(--muted-foreground))' }}>
        <div>
          Showing page <strong>{currentPage + 1}</strong> of <strong>{totalPages || 1}</strong>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>Sort:</span>
          <select 
            className="form-control" 
            style={{ width: '150px', padding: '0.25rem 0.5rem', fontSize: '0.85rem' }}
            value={`${sortField},${sortDir}`}
            onChange={(e) => {
              const [field, dir] = e.target.value.split(',');
              setSortField(field);
              setSortDir(dir);
            }}
          >
            <option value="createdAt,desc">Newest First</option>
            <option value="createdAt,asc">Oldest First</option>
            <option value="itemName,asc">Name A-Z</option>
            <option value="itemName,desc">Name Z-A</option>
          </select>
        </div>
      </div>

      {/* Result Cards Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner"></div></div>
      ) : items.length === 0 ? (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem', gap: '1rem', borderStyle: 'dashed' }}>
          <span style={{ fontSize: '2.5rem' }}>🔍</span>
          <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>No Reports Found</div>
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem', maxWidth: '350px', textAlign: 'center' }}>
            No results match your search keywords or active filters. Try refining your parameters.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {items.map((item) => (
            <Link 
              to={activeType === 'lost' ? `/lost-item/${item.id}` : `/found-item/${item.id}`} 
              key={item.id} 
              className="card card-hover" 
              style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '1rem' }}
            >
              <div style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16/10',
                borderRadius: 'calc(var(--radius) - 0.5rem)',
                overflow: 'hidden',
                border: '1px solid hsl(var(--border) / 0.5)'
              }}>
                <img 
                  src={item.imageUrls?.[0] || 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=600'} 
                  alt={item.itemName} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span 
                  className={`badge badge-${activeType === 'lost' ? 'pending' : 'success'}`}
                  style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', boxShadow: 'var(--shadow-md)' }}
                >
                  {activeType}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{item.itemName}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 650 }}>
                      {item.category.name}
                    </span>
                  </div>
                  {item.rewardAmount && (
                    <span style={{ fontSize: '0.9rem', color: 'hsl(var(--success))', fontWeight: 700 }}>
                      ${item.rewardAmount}
                    </span>
                  )}
                </div>

                <p style={{
                  fontSize: '0.85rem',
                  color: 'hsl(var(--muted-foreground))',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  flex: 1
                }}>
                  {item.description || 'No description provided.'}
                </p>

                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.25rem',
                  fontSize: '0.8rem',
                  color: 'hsl(var(--muted-foreground))',
                  paddingTop: '0.5rem',
                  borderTop: '1px solid hsl(var(--border) / 0.5)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <MapPin size={12} /> {activeType === 'lost' ? item.locationLost : item.foundLocation}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Calendar size={12} /> {activeType === 'lost' ? new Date(item.dateLost).toLocaleDateString() : new Date(item.dateFound).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination control footer bar */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '1.5rem' }}>
          <button 
            disabled={currentPage === 0}
            onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
            className="btn btn-secondary"
            style={{ padding: '0.5rem', borderRadius: '50%' }}
          >
            <ChevronLeft size={18} />
          </button>
          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
            Page {currentPage + 1} of {totalPages}
          </span>
          <button 
            disabled={currentPage === totalPages - 1}
            onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
            className="btn btn-secondary"
            style={{ padding: '0.5rem', borderRadius: '50%' }}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

    </div>
  );
}
