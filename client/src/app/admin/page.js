'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
const API = 'http://localhost:5000/api';
export default function AdminPage() {
  const router = useRouter();
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('properties');
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token) { router.push('/login'); return; }
    const user = JSON.parse(userData);
    if (user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    const headers = { 'Authorization': `Bearer ${token}` };
    Promise.all([
      fetch(`${API}/properties`, { headers }).then(r => r.json()),
      fetch(`${API}/bookings`, { headers }).then(r => r.json()),
      fetch(`${API}/maintenance`, { headers }).then(r => r.json())
    ])
      .then(([p, b, m]) => {
        setProperties(Array.isArray(p) ? p : []);
        setBookings(Array.isArray(b) ? b : []);
        setMaintenance(Array.isArray(m) ? m : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);
  const deleteProperty = async (propId) => {
    if (!confirm('Delete this property?')) return;
    const token = localStorage.getItem('token');
    await fetch(`${API}/properties/${propId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setProperties(properties.filter(p => p.id !== propId));
  };
  const updateBooking = async (bookingId, status) => {
    const token = localStorage.getItem('token');
    await fetch(`${API}/bookings/${bookingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ status })
    });
    setBookings(bookings.map(b => b.id === bookingId ? { ...b, status } : b));
  };
  const updateMaintenance = async (reqId, status) => {
    const token = localStorage.getItem('token');
    await fetch(`${API}/maintenance/${reqId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ status })
    });
    setMaintenance(maintenance.map(m => m.id === reqId ? { ...m, status } : m));
  };
  if (loading) return <><Navbar /><div className="container"><div className="loading">Loading admin panel...</div></div></>;
  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>Admin Control Panel</h1>
          <p>Manage the entire rental platform</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{properties.length}</div>
            <div className="stat-label">Total Properties</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{bookings.length}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{maintenance.length}</div>
            <div className="stat-label">Maintenance Requests</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              ₹{bookings.filter(b => b.status === 'confirmed').reduce((s, b) => s + parseFloat(b.totalAmount || 0), 0).toLocaleString()}
            </div>
            <div className="stat-label">Total Revenue</div>
          </div>
        </div>
        <div className="flex-gap mb-2">
          <button
            className={`btn ${activeTab === 'properties' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('properties')}
          >Properties</button>
          <button
            className={`btn ${activeTab === 'bookings' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('bookings')}
          >Bookings</button>
          <button
            className={`btn ${activeTab === 'maintenance' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('maintenance')}
          >Maintenance</button>
        </div>
        {activeTab === 'properties' && (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Owner</th>
                  <th>City</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {properties.map(p => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td><a href={`/properties/${p.id}`}>{p.title}</a></td>
                    <td>{p.owner ? p.owner.name : 'N/A'}</td>
                    <td>{p.city}</td>
                    <td>₹{Number(p.price).toLocaleString()}</td>
                    <td><span className={`badge badge-${p.status}`}>{p.status}</span></td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteProperty(p.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {activeTab === 'bookings' && (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Property</th>
                  <th>Tenant</th>
                  <th>Dates</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b.id}>
                    <td>{b.id}</td>
                    <td>{b.Property ? b.Property.title : 'N/A'}</td>
                    <td>{b.tenant ? b.tenant.name : 'N/A'}</td>
                    <td>{b.startDate} → {b.endDate}</td>
                    <td>₹{Number(b.totalAmount).toLocaleString()}</td>
                    <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                    <td>
                      {b.status === 'pending' && (
                        <div className="actions-row">
                          <button className="btn btn-success btn-sm" onClick={() => updateBooking(b.id, 'confirmed')}>Confirm</button>
                          <button className="btn btn-danger btn-sm" onClick={() => updateBooking(b.id, 'cancelled')}>Cancel</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {activeTab === 'maintenance' && (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Property</th>
                  <th>Requested By</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {maintenance.map(m => (
                  <tr key={m.id}>
                    <td>{m.id}</td>
                    <td>{m.title}</td>
                    <td>{m.Property ? m.Property.title : 'N/A'}</td>
                    <td>{m.requester ? m.requester.name : 'N/A'}</td>
                    <td><span className={`badge badge-${m.priority}`}>{m.priority}</span></td>
                    <td><span className={`badge badge-${m.status}`}>{m.status}</span></td>
                    <td>
                      <div className="actions-row">
                        {m.status === 'pending' && (
                          <button className="btn btn-warning btn-sm" onClick={() => updateMaintenance(m.id, 'in_progress')}>Start</button>
                        )}
                        {m.status === 'in_progress' && (
                          <button className="btn btn-success btn-sm" onClick={() => updateMaintenance(m.id, 'resolved')}>Resolve</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
