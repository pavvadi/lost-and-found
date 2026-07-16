import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Eye, ShieldAlert, CheckCircle, AlertTriangle, Bell, User, Clock, Trash2, Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user, updateProfileState } = useAuth();
  const { showSuccess, showError } = useToast();
  const [activeTab, setActiveTab] = useState('reports'); // reports, claims, incoming, notifications, profile
  const [stats, setStats] = useState(null);
  const [lostReports, setLostReports] = useState([]);
  const [foundReports, setFoundReports] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [incomingClaims, setIncomingClaims] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({ fullName: user?.fullName || '', phoneNumber: user?.phoneNumber || '' });
  const [profileSaving, setProfileSaving] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, lostRes, foundRes, claimsRes, notifRes] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/lost-items/my-reports'),
        axios.get('/api/found-items/my-reports'),
        axios.get('/api/claims/my-claims'),
        axios.get('/api/notifications')
      ]);

      setStats(statsRes.data);
      setLostReports(lostRes.data);
      setFoundReports(foundRes.data);
      setMyClaims(claimsRes.data);
      setNotifications(notifRes.data);

      // Fetch claims on reported found items (incoming claims)
      const foundItems = foundRes.data;
      const incomingClaimsList = [];
      for (const item of foundItems) {
        if (item.status !== 'RETURNED') {
          const itemClaimsRes = await axios.get(`/api/claims/item/${item.id}`);
          incomingClaimsList.push(...itemClaimsRes.data);
        }
      }
      setIncomingClaims(incomingClaimsList);

    } catch (err) {
      console.error('Failed to load dashboard data', err);
      showError('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      const response = await axios.put('/api/users/profile', {
        fullName: profileForm.fullName,
        phoneNumber: profileForm.phoneNumber
      });
      updateProfileState(response.data);
      showSuccess('Profile updated successfully!');
    } catch (err) {
      showError('Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleMarkLostRecovered = async (id) => {
    try {
      await axios.put(`/api/lost-items/${id}/recover`);
      showSuccess('Item marked as recovered!');
      fetchDashboardData();
    } catch (err) {
      showError('Failed to update status.');
    }
  };

  const handleMarkFoundReturned = async (id) => {
    try {
      await axios.put(`/api/found-items/${id}/return`);
      showSuccess('Item marked as returned!');
      fetchDashboardData();
    } catch (err) {
      showError('Failed to update status.');
    }
  };

  const handleDeleteLostItem = async (id) => {
    if (!window.confirm('Are you sure you want to delete this lost report?')) return;
    try {
      await axios.delete(`/api/lost-items/${id}`);
      showSuccess('Lost item report deleted.');
      fetchDashboardData();
    } catch (err) {
      showError('Failed to delete report.');
    }
  };

  const handleDeleteFoundItem = async (id) => {
    if (!window.confirm('Are you sure you want to delete this found report?')) return;
    try {
      await axios.delete(`/api/found-items/${id}`);
      showSuccess('Found item report deleted.');
      fetchDashboardData();
    } catch (err) {
      showError('Failed to delete report.');
    }
  };

  const handleNotificationRead = async (id) => {
    try {
      await axios.put(`/api/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      // reload stats for unread count
      const statsRes = await axios.get('/api/admin/stats');
      setStats(statsRes.data);
    } catch (err) {
      console.error('Failed to mark read', err);
    }
  };

  const handleClaimReview = async (claimId, action) => {
    try {
      await axios.put(`/api/claims/${claimId}/${action}`);
      showSuccess(`Claim request ${action}ed successfully.`);
      fetchDashboardData();
    } catch (err) {
      showError('Failed to complete claim review action.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Welcome, {user?.fullName}</h1>
        <p style={{ color: 'hsl(var(--muted-foreground))' }}>Manage your reported items, track incoming claims, and review alert updates.</p>
      </div>

      {/* Metrics Row */}
      {stats && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.5rem'
        }}>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>🔍</span>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats.userLostItems}</div>
              <div style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Lost Reported</div>
            </div>
          </div>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>📦</span>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats.userFoundItems}</div>
              <div style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Found Reported</div>
            </div>
          </div>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>📋</span>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats.userPendingClaims}</div>
              <div style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Pending Claims</div>
            </div>
          </div>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>🔔</span>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats.unreadNotifications}</div>
              <div style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Unread Alerts</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Selectors */}
      <div style={{ display: 'flex', borderBottom: '1px solid hsl(var(--border))', overflowX: 'auto', gap: '1rem' }}>
        {[
          { key: 'reports', label: 'My Listings' },
          { key: 'claims', label: 'Submitted Claims' },
          { key: 'incoming', label: `Claims on My Finds (${incomingClaims.length})` },
          { key: 'notifications', label: 'Alerts Logs' },
          { key: 'profile', label: 'Settings' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '1rem 0.5rem',
              fontWeight: 600,
              fontSize: '0.9rem',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              color: activeTab === tab.key ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
              borderBottom: activeTab === tab.key ? '3px solid hsl(var(--primary))' : '3px solid transparent',
              whiteSpace: 'nowrap'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner"></div></div>
      ) : (
        <div className="animate-fade-in">
          
          {/* Tab 1: My Listings */}
          {activeTab === 'reports' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
              
              {/* Lost Items List */}
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>My Lost Item Reports</h3>
                {lostReports.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'hsl(var(--muted-foreground))' }}>
                    You have not reported any lost items.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
                    {lostReports.map((item) => (
                      <div key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                          <img src={item.imageUrls?.[0] || 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=150'} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '0.4rem' }} alt="" />
                          <div>
                            <h4 style={{ fontWeight: 700, fontSize: '0.95rem' }}>{item.itemName}</h4>
                            <div style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>{item.category.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))', marginTop: '0.25rem' }}>Reported: {new Date(item.createdAt).toLocaleDateString()}</div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className={`badge badge-${item.status === 'PENDING_APPROVAL' ? 'pending' : item.status === 'APPROVED' ? 'approved' : item.status === 'RECOVERED' ? 'success' : 'danger'}`}>
                            {item.status.replace('_', ' ')}
                          </span>

                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <Link to={`/lost-item/${item.id}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.6rem', borderRadius: '0.4rem', fontSize: '0.8rem' }}>
                              <Eye size={14} /> View
                            </Link>
                            
                            {item.status === 'APPROVED' && (
                              <button onClick={() => handleMarkLostRecovered(item.id)} className="btn btn-primary" style={{ padding: '0.4rem 0.6rem', borderRadius: '0.4rem', fontSize: '0.8rem', backgroundColor: 'hsl(var(--success))' }}>
                                <Check size={14} /> Recovered
                              </button>
                            )}

                            <button onClick={() => handleDeleteLostItem(item.id)} className="btn btn-secondary" style={{ padding: '0.4rem 0.6rem', borderRadius: '0.4rem', fontSize: '0.8rem', color: 'hsl(var(--destructive))' }}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Found Items List */}
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>My Found Item Reports</h3>
                {foundReports.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'hsl(var(--muted-foreground))' }}>
                    You have not reported any found items.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
                    {foundReports.map((item) => (
                      <div key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                          <img src={item.imageUrls?.[0] || 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=150'} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '0.4rem' }} alt="" />
                          <div>
                            <h4 style={{ fontWeight: 700, fontSize: '0.95rem' }}>{item.itemName}</h4>
                            <div style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>{item.category.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))', marginTop: '0.25rem' }}>Reported: {new Date(item.createdAt).toLocaleDateString()}</div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className={`badge badge-${item.status === 'PENDING_APPROVAL' ? 'pending' : item.status === 'APPROVED' ? 'approved' : item.status === 'RETURNED' ? 'success' : 'danger'}`}>
                            {item.status.replace('_', ' ')}
                          </span>

                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <Link to={`/found-item/${item.id}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.6rem', borderRadius: '0.4rem', fontSize: '0.8rem' }}>
                              <Eye size={14} /> View
                            </Link>

                            {item.status === 'APPROVED' && (
                              <button onClick={() => handleMarkFoundReturned(item.id)} className="btn btn-primary" style={{ padding: '0.4rem 0.6rem', borderRadius: '0.4rem', fontSize: '0.8rem', backgroundColor: 'hsl(var(--success))' }}>
                                <Check size={14} /> Returned
                              </button>
                            )}

                            <button onClick={() => handleDeleteFoundItem(item.id)} className="btn btn-secondary" style={{ padding: '0.4rem 0.6rem', borderRadius: '0.4rem', fontSize: '0.8rem', color: 'hsl(var(--destructive))' }}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* Tab 2: My Claims */}
          {activeTab === 'claims' && (
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>Claims Submitted for Found Items</h3>
              {myClaims.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'hsl(var(--muted-foreground))' }}>
                  You have not submitted claims on any items.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {myClaims.map((claim) => (
                    <div key={claim.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem' }}>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <img src={claim.foundItem.imageUrls?.[0] || 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=150'} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '0.4rem' }} alt="" />
                        <div>
                          <h4 style={{ fontWeight: 700, fontSize: '0.95rem' }}>{claim.foundItem.itemName}</h4>
                          <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', marginTop: '0.1rem' }}>Claimed on: {new Date(claim.createdAt).toLocaleDateString()}</p>
                          <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Proof: {claim.proofDescription}</p>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span className={`badge badge-${claim.status === 'PENDING' ? 'pending' : claim.status === 'APPROVED' ? 'success' : 'danger'}`}>
                          {claim.status}
                        </span>
                        
                        <Link to={`/found-item/${claim.foundItem.id}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.6rem', borderRadius: '0.4rem', fontSize: '0.8rem' }}>
                          Detail
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Incoming Claims */}
          {activeTab === 'incoming' && (
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>Claim Requests on Items You Found</h3>
              {incomingClaims.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'hsl(var(--muted-foreground))' }}>
                  No one has submitted a claim request on your reported found items yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {incomingClaims.map((claim) => (
                    <div key={claim.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '1.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                          <img src={claim.foundItem.imageUrls?.[0] || 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=150'} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '0.4rem' }} alt="" />
                          <div>
                            <h4 style={{ fontWeight: 700, fontSize: '0.95rem' }}>{claim.foundItem.itemName}</h4>
                            <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Claimant: <strong>{claim.claimant.fullName}</strong> ({claim.claimant.email})</p>
                            <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Phone: {claim.claimant.phoneNumber}</p>
                          </div>
                        </div>
                        <span className="badge badge-pending">PENDING REVIEW</span>
                      </div>

                      <div className="glass" style={{ padding: '1rem', borderRadius: '0.5rem', fontSize: '0.9rem', border: '1px solid hsl(var(--border))' }}>
                        <strong>Ownership Proof:</strong>
                        <p style={{ marginTop: '0.25rem', color: 'hsl(var(--foreground))' }}>{claim.proofDescription}</p>
                        
                        {claim.imageUrls && claim.imageUrls.length > 0 && (
                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                            {claim.imageUrls.map((url, idx) => (
                              <a href={url} target="_blank" rel="noreferrer" key={idx}>
                                <img src={url} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '0.3rem', border: '1px solid hsl(var(--border))' }} alt="Proof attachment" />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'end', gap: '0.75rem' }}>
                        <button onClick={() => handleClaimReview(claim.id, 'reject')} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', borderRadius: '0.5rem', color: 'hsl(var(--destructive))' }}>
                          <X size={16} /> Reject Claim
                        </button>
                        <button onClick={() => handleClaimReview(claim.id, 'approve')} className="btn btn-primary" style={{ padding: '0.5rem 1rem', borderRadius: '0.5rem', backgroundColor: 'hsl(var(--success))' }}>
                          <Check size={16} /> Approve & Reveal Contact
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Notifications */}
          {activeTab === 'notifications' && (
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>Your Alert History</h3>
              {notifications.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'hsl(var(--muted-foreground))' }}>
                  No alerts logged.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      onClick={() => !notif.isRead && handleNotificationRead(notif.id)}
                      className="card" 
                      style={{ 
                        display: 'flex', 
                        gap: '1rem', 
                        padding: '1.25rem',
                        borderLeft: notif.isRead ? '3px solid transparent' : '3px solid hsl(var(--primary))',
                        cursor: notif.isRead ? 'default' : 'pointer',
                        backgroundColor: notif.isRead ? 'hsl(var(--card))' : 'hsl(var(--primary) / 0.04)'
                      }}
                    >
                      <span style={{ fontSize: '1.5rem' }}>
                        {notif.type === 'MATCH_FOUND' ? '✨' : notif.type === 'CLAIM_REQUEST' ? '📋' : '🔔'}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h4 style={{ fontWeight: 750, fontSize: '0.95rem' }}>{notif.title}</h4>
                          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))' }}>{new Date(notif.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'hsl(var(--muted-foreground))', marginTop: '0.2rem' }}>{notif.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 5: Profile ProfileSettings */}
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSave} className="card" style={{ maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Profile Information</h3>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={profileForm.phoneNumber}
                  onChange={(e) => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                  required
                />
              </div>
              <button type="submit" disabled={profileSaving} className="btn btn-primary" style={{ width: '100%' }}>
                {profileSaving ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </form>
          )}

        </div>
      )}
    </div>
  );
}
