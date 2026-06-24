'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
const API = 'http://localhost:5000/api';
export default function MaintenancePage() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ propertyId: '', title: '', description: '', priority: 'medium' });
  const [formMsg, setFormMsg] = useState('');
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token) { router.push('/login'); return; }
    if (userData) setUser(JSON.parse(userData));
    const headers = { 'Authorization': `Bearer ${token}` };
    Promise.all([
      fetch(`${API}/maintenance`, { headers }).then(r => r.json()),
      fetch(`${API}/bookings`, { headers }).then(r => r.json())
    ])
      .then(([m, b]) => {
        setRequests(Array.isArray(m) ? m : []);
        setBookings(Array.isArray(b) ? b : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormMsg('');
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API}/maintenance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) { setFormMsg(data.message); return; }
      setFormMsg('Request submitted!');
      setRequests([data.request, ...requests]);
      setShowForm(false);
      setForm({ propertyId: '', title: '', description: '', priority: 'medium' });
    } catch (err) {
      setFormMsg('Failed to submit request.');
    }
  };
  const updateStatus = async (reqId, newStatus) => {
    const token = localStorage.getItem('token');
    try {
      await fetch(`${API}/maintenance/${reqId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      setRequests(requests.map(r => r.id === reqId ? { ...r, status: newStatus } : r));
    } catch (err) {
      alert('Failed to update status.');
    }
  };
  const myProperties = bookings
    .filter(b => b.status === 'confirmed' && b.Property)
    .map(b => b.Property)
    .filter((p, i, arr) => arr.findIndex(x => x.id === p.id) === i);
  if (loading) return <><Navbar /><div className="container"><div className="loading">Loading...</div></div></>;
  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header flex-between">
          <div>
            <h1>Maintenance Requests</h1>
            <p>Submit and track property maintenance issues</p>
          </div>
          {user && user.role === 'tenant' && (
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? '✕ Close' : '+ New Request'}
            </button>
          )}
        </div>
        {showForm && (
          <div className="card mb-3">
            <h2 className="section-title">New Maintenance Request</h2>
            {formMsg && <div className="alert alert-info">{formMsg}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Property</label>
                <select name="propertyId" className="form-control" value={form.propertyId} onChange={handleChange} required>
                  <option value="">Select property</option>
                  {myProperties.map(p => (
                    <option key={p.id} value={p.id}>{p.title} - {p.address}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Issue Title</label>
                <input name="title" className="form-control" placeholder="e.g. Leaking faucet" value={form.title} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="description" className="form-control" placeholder="Describe the issue in detail..." value={form.description} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select name="priority" className="form-control" value={form.priority} onChange={handleChange}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary">Submit Request</button>
            </form>
          </div>
        )}
        {requests.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Property</th>
                  {user && user.role !== 'tenant' && <th>Requested By</th>}
                  <th>Priority</th>
                  <th>Status</th>
                  {user && (user.role === 'owner' || user.role === 'admin') && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {requests.map(req => (
                  <tr key={req.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{req.title}</div>
                      {req.description && (
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                          {req.description.substring(0, 80)}...
                        </div>
                      )}
                    </td>
                    <td>{req.Property ? req.Property.title : 'N/A'}</td>
                    {user && user.role !== 'tenant' && (
                      <td>{req.requester ? req.requester.name : 'N/A'}</td>
                    )}
                    <td><span className={`badge badge-${req.priority}`}>{req.priority}</span></td>
                    <td><span className={`badge badge-${req.status}`}>{req.status}</span></td>
                    {user && (user.role === 'owner' || user.role === 'admin') && (
                      <td>
                        <div className="actions-row">
                          {req.status === 'pending' && (
                            <button className="btn btn-warning btn-sm" onClick={() => updateStatus(req.id, 'in_progress')}>
                              Start Work
                            </button>
                          )}
                          {req.status === 'in_progress' && (
                            <button className="btn btn-success btn-sm" onClick={() => updateStatus(req.id, 'resolved')}>
                              Mark Resolved
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="icon">🔧</div>
            <p>No maintenance requests.</p>
          </div>
        )}
      </div>
    </>
  );
}
