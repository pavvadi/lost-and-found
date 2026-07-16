import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useToast } from '../context/ToastContext';
import { ShieldAlert, Users, Check, X, FileText, Download, BarChart2, Ban, ShieldCheck, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminPage() {
  const { showSuccess, showError } = useToast();
  const [activeSubTab, setActiveSubTab] = useState('approvals'); // approvals, users, analytics
  const [pendingLost, setPendingLost] = useState([]);
  const [pendingFound, setPendingFound] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, lostRes, foundRes] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/admin/users'),
        axios.get('/api/lost-items?status=PENDING_APPROVAL'),
        axios.get('/api/found-items?status=PENDING_APPROVAL')
      ]);

      setStats(statsRes.data);
      setUsersList(usersRes.data);
      setPendingLost(lostRes.data.content || []);
      setPendingFound(foundRes.data.content || []);
    } catch (err) {
      console.error('Failed to load admin logs', err);
      showError('Failed to fetch administrative data logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleVerifyItem = async (type, id, action) => {
    try {
      await axios.put(`/api/admin/verify-item/${type}/${id}?status=${action}`);
      showSuccess(`Post has been ${action.toLowerCase()} successfully.`);
      fetchAdminData();
    } catch (err) {
      showError('Verification request failed.');
    }
  };

  const handleToggleUserBan = async (userObj) => {
    const targetStatus = userObj.status === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
    try {
      await axios.put(`/api/admin/users/${userObj.id}/status?status=${targetStatus}`);
      showSuccess(`User has been ${targetStatus === 'BANNED' ? 'suspended' : 'activated'}.`);
      fetchAdminData();
    } catch (err) {
      showError('Failed to modify user status.');
    }
  };

  const downloadPdfReport = () => {
    window.open('/api/admin/reports/pdf', '_blank');
  };

  const downloadCsvReport = () => {
    window.open('/api/admin/reports/csv', '_blank');
  };

  // Extract variables for rendering pure CSS charts
  const categoryWise = stats?.categoryWiseReports || {};
  const maxCategoryCount = Math.max(...Object.values(categoryWise), 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldAlert style={{ color: 'hsl(var(--primary))' }} /> Portal Administration Console
        </h1>
        <p style={{ color: 'hsl(var(--muted-foreground))' }}>Review pending listings, moderate user accounts, export registry reports, and view system statistics.</p>
      </div>

      {/* Tab bar switch */}
      <div style={{ display: 'flex', borderBottom: '1px solid hsl(var(--border))', gap: '1rem', overflowX: 'auto' }}>
        {[
          { key: 'approvals', label: 'Verifications Queue' },
          { key: 'users', label: 'User Directory Management' },
          { key: 'analytics', label: 'Reports & Aggregates' }
        ].map((sub) => (
          <button
            key={sub.key}
            onClick={() => setActiveSubTab(sub.key)}
            style={{
              padding: '1rem 0.5rem',
              fontWeight: 650,
              fontSize: '0.9rem',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              color: activeSubTab === sub.key ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
              borderBottom: activeSubTab === sub.key ? '3px solid hsl(var(--primary))' : '3px solid transparent',
              whiteSpace: 'nowrap'
            }}
          >
            {sub.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner"></div></div>
      ) : (
        <div className="animate-fade-in">
          
          {/* Subtab 1: approvals */}
          {activeSubTab === 'approvals' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              
              {/* Lost Items Approvals */}
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.0rem' }}>Pending Lost Reports ({pendingLost.length})</h3>
                {pendingLost.length === 0 ? (
                  <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'hsl(var(--muted-foreground))' }}>
                    No lost items awaiting verification.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {pendingLost.map((item) => (
                      <div key={item.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem' }}>
                        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                          <img src={item.imageUrls?.[0] || 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=150'} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '0.4rem' }} alt="" />
                          <div>
                            <h4 style={{ fontWeight: 750, fontSize: '0.95rem' }}>{item.itemName}</h4>
                            <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Reporter: {item.user.fullName} ({item.user.email})</p>
                            <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Date: {item.dateLost} | Location: {item.locationLost}</p>
                          </div>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button onClick={() => handleVerifyItem('lost', item.id, 'REJECTED')} className="btn btn-secondary" style={{ padding: '0.45rem 0.8rem', color: 'hsl(var(--destructive))', borderRadius: '0.4rem', fontSize: '0.8rem' }}>
                            <X size={14} /> Reject
                          </button>
                          <button onClick={() => handleVerifyItem('lost', item.id, 'APPROVED')} className="btn btn-primary" style={{ padding: '0.45rem 0.8rem', backgroundColor: 'hsl(var(--success))', borderRadius: '0.4rem', fontSize: '0.8rem' }}>
                            <Check size={14} /> Approve
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Found Items Approvals */}
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.0rem' }}>Pending Found Reports ({pendingFound.length})</h3>
                {pendingFound.length === 0 ? (
                  <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'hsl(var(--muted-foreground))' }}>
                    No found items awaiting verification.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {pendingFound.map((item) => (
                      <div key={item.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem' }}>
                        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                          <img src={item.imageUrls?.[0] || 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=150'} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '0.4rem' }} alt="" />
                          <div>
                            <h4 style={{ fontWeight: 750, fontSize: '0.95rem' }}>{item.itemName}</h4>
                            <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Finder: {item.user.fullName} ({item.user.email})</p>
                            <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Date: {item.dateFound} | Location: {item.foundLocation}</p>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button onClick={() => handleVerifyItem('found', item.id, 'REJECTED')} className="btn btn-secondary" style={{ padding: '0.45rem 0.8rem', color: 'hsl(var(--destructive))', borderRadius: '0.4rem', fontSize: '0.8rem' }}>
                            <X size={14} /> Reject
                          </button>
                          <button onClick={() => handleVerifyItem('found', item.id, 'APPROVED')} className="btn btn-primary" style={{ padding: '0.45rem 0.8rem', backgroundColor: 'hsl(var(--success))', borderRadius: '0.4rem', fontSize: '0.8rem' }}>
                            <Check size={14} /> Approve
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* Subtab 2: users */}
          {activeSubTab === 'users' && (
            <div className="card" style={{ padding: 0, overflowX: 'auto', border: '1px solid hsl(var(--border))' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--secondary) / 0.4)' }}>
                    <th style={{ padding: '1rem' }}>User ID</th>
                    <th style={{ padding: '1rem' }}>Name</th>
                    <th style={{ padding: '1rem' }}>Email Address</th>
                    <th style={{ padding: '1rem' }}>Phone</th>
                    <th style={{ padding: '1rem' }}>Role</th>
                    <th style={{ padding: '1rem' }}>Status</th>
                    <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map((usr) => (
                    <tr key={usr.id} style={{ borderBottom: '1px solid hsl(var(--border) / 0.5)' }}>
                      <td style={{ padding: '1rem', fontWeight: 650 }}>#{usr.id}</td>
                      <td style={{ padding: '1rem' }}>{usr.fullName}</td>
                      <td style={{ padding: '1rem' }}>{usr.email}</td>
                      <td style={{ padding: '1rem' }}>{usr.phoneNumber}</td>
                      <td style={{ padding: '1rem' }}>
                        <span className={`badge ${usr.role === 'ROLE_ADMIN' ? 'badge-approved' : 'badge-pending'}`}>
                          {usr.role.replace('ROLE_', '')}
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span className={`badge ${usr.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                          {usr.status}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        {usr.email !== 'admin@lostandfound.com' && (
                          <button
                            onClick={() => handleToggleUserBan(usr)}
                            className={`btn ${usr.status === 'ACTIVE' ? 'btn-danger' : 'btn-primary'}`}
                            style={{ padding: '0.4rem 0.6rem', borderRadius: '0.4rem', fontSize: '0.75rem', backgroundColor: usr.status === 'ACTIVE' ? 'hsl(var(--destructive))' : 'hsl(var(--success))' }}
                          >
                            {usr.status === 'ACTIVE' ? <Ban size={12} /> : <ShieldCheck size={12} />}
                            {usr.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Subtab 3: analytics */}
          {activeSubTab === 'analytics' && stats && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
              
              {/* Aggregates Dashboard */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '1.5rem'
              }}>
                <div className="card" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.totalUsers}</div>
                  <div style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Registered Users</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.totalLostItems}</div>
                  <div style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Total Lost Reports</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.totalFoundItems}</div>
                  <div style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Total Found Reports</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'hsl(var(--success))' }}>{stats.successfulReturns}</div>
                  <div style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Successful Re-unions</div>
                </div>
              </div>

              {/* PDF & CSV Export Triggers */}
              <div className="card glass" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1.5rem',
                border: '1px solid hsl(var(--border))'
              }}>
                <div>
                  <h4 style={{ fontWeight: 750, fontSize: '1.05rem' }}>Download Portal Reports</h4>
                  <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Export tabular representations of all active catalog lost and found records.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button onClick={downloadCsvReport} className="btn btn-secondary">
                    <Download size={16} /> Export CSV
                  </button>
                  <button onClick={downloadPdfReport} className="btn btn-primary">
                    <FileText size={16} /> Export PDF Report
                  </button>
                </div>
              </div>

              {/* Dynamic CSS Bar Charts */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem' }}>
                
                {/* Category count chart */}
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Items Distribution by Category</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {Object.entries(categoryWise).map(([catName, count]) => {
                      const percentage = Math.round((count / maxCategoryCount) * 100);
                      return (
                        <div key={catName} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600 }}>
                            <span>{catName}</span>
                            <span style={{ color: 'hsl(var(--primary))' }}>{count} items</span>
                          </div>
                          <div style={{ height: '8px', backgroundColor: 'hsl(var(--secondary))', borderRadius: '50px', overflow: 'hidden' }}>
                            <div style={{ width: `${percentage}%`, height: '100%', backgroundColor: 'hsl(var(--primary))', transition: 'width 1.5s ease', borderRadius: '50px' }}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Monthly statistics */}
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Monthly Reports Overview</h3>
                  {Object.keys(stats.monthlyReports || {}).length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'hsl(var(--muted-foreground))' }}>No monthly distribution data logged.</div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {Object.entries(stats.monthlyReports).map(([month, count]) => (
                        <div key={month} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid hsl(var(--border) / 0.5)', paddingBottom: '0.5rem' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{month}</span>
                          <span className="badge badge-approved" style={{ fontWeight: 750 }}>{count} reports</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

        </div>
      )}
    </div>
  );
}
