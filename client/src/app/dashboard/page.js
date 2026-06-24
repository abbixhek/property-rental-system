'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
const API = 'http://localhost:5000/api';
export default function TenantDashboard() {
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    const headers = { 'Authorization': `Bearer ${token}` };
    Promise.all([
      fetch(`${API}/bookings`, { headers }).then(r => r.json()),
      fetch(`${API}/payments`, { headers }).then(r => r.json()),
      fetch(`${API}/maintenance`, { headers }).then(r => r.json())
    ])
      .then(([b, p, m]) => {
        setBookings(Array.isArray(b) ? b : []);
        setPayments(Array.isArray(p) ? p : []);
        setMaintenance(Array.isArray(m) ? m : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);
  if (loading) return <><Navbar /><div className="container"><div className="loading">Loading dashboard...</div></div></>;
  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>Tenant Dashboard</h1>
          <p>Overview of your rental activity</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{bookings.length}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{bookings.filter(b => b.status === 'confirmed').length}</div>
            <div className="stat-label">Active Bookings</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{payments.length}</div>
            <div className="stat-label">Payments Made</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{maintenance.filter(m => m.status === 'pending').length}</div>
            <div className="stat-label">Pending Requests</div>
          </div>
        </div>
        <h2 className="section-title">Recent Bookings</h2>
        {bookings.length > 0 ? (
          <div className="table-container mb-3">
            <table>
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.slice(0, 5).map(booking => (
                  <tr key={booking.id}>
                    <td>{booking.Property ? booking.Property.title : 'N/A'}</td>
                    <td>{booking.startDate}</td>
                    <td>{booking.endDate}</td>
                    <td>₹{Number(booking.totalAmount).toLocaleString()}</td>
                    <td><span className={`badge badge-${booking.status}`}>{booking.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state mb-3"><p>No bookings yet.</p></div>
        )}
        <h2 className="section-title">Maintenance Requests</h2>
        {maintenance.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Property</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {maintenance.slice(0, 5).map(req => (
                  <tr key={req.id}>
                    <td>{req.title}</td>
                    <td>{req.Property ? req.Property.title : 'N/A'}</td>
                    <td><span className={`badge badge-${req.priority}`}>{req.priority}</span></td>
                    <td><span className={`badge badge-${req.status}`}>{req.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state"><p>No maintenance requests.</p></div>
        )}
      </div>
    </>
  );
}
