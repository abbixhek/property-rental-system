'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
const API = 'http://localhost:5000/api';
export default function OwnerDashboard() {
  const router = useRouter();
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', address: '', city: '',
    price: '', bedrooms: 1, bathrooms: 1, propertyType: 'apartment', image: ''
  });
  const [formMsg, setFormMsg] = useState('');
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.push('/login'); return; }
    const headers = { 'Authorization': `Bearer ${token}` };
    Promise.all([
      fetch(`${API}/properties`, { headers }).then(r => r.json()),
      fetch(`${API}/bookings`, { headers }).then(r => r.json())
    ])
      .then(([p, b]) => {
        const user = JSON.parse(localStorage.getItem('user'));
        setProperties(Array.isArray(p) ? p.filter(prop => prop.ownerId === user.id) : []);
        setBookings(Array.isArray(b) ? b : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleAddProperty = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API}/properties`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) { setFormMsg(data.message); return; }
      setFormMsg('Property added successfully!');
      setProperties([data.property, ...properties]);
      setShowAddForm(false);
      setForm({ title: '', description: '', address: '', city: '', price: '', bedrooms: 1, bathrooms: 1, propertyType: 'apartment', image: '' });
    } catch (err) {
      setFormMsg('Failed to add property.');
    }
  };
  // Delete property
  const handleDelete = async (propId) => {
    if (!confirm('Are you sure you want to delete this property?')) return;
    const token = localStorage.getItem('token');
    try {
      await fetch(`${API}/properties/${propId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setProperties(properties.filter(p => p.id !== propId));
    } catch (err) {
      alert('Failed to delete property.');
    }
  };
  const totalEarnings = bookings
    .filter(b => b.status === 'confirmed' || b.status === 'completed')
    .reduce((sum, b) => sum + parseFloat(b.totalAmount || 0), 0);
  if (loading) return <><Navbar /><div className="container"><div className="loading">Loading dashboard...</div></div></>;
  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header flex-between">
          <div>
            <h1>Owner Dashboard</h1>
            <p>Manage your properties and bookings</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
            {showAddForm ? '✕ Close' : '+ Add Property'}
          </button>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{properties.length}</div>
            <div className="stat-label">My Properties</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{bookings.length}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{bookings.filter(b => b.status === 'pending').length}</div>
            <div className="stat-label">Pending Bookings</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">₹{totalEarnings.toLocaleString()}</div>
            <div className="stat-label">Total Earnings</div>
          </div>
        </div>
        {showAddForm && (
          <div className="card mb-3">
            <h2 className="section-title">Add New Property</h2>
            {formMsg && <div className="alert alert-info">{formMsg}</div>}
            <form onSubmit={handleAddProperty}>
              <div className="form-group">
                <label>Title</label>
                <input name="title" className="form-control" placeholder="Property title" value={form.title} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="description" className="form-control" placeholder="Describe your property" value={form.description} onChange={handleChange} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Address</label>
                  <input name="address" className="form-control" placeholder="Full address" value={form.address} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>City</label>
                  <input name="city" className="form-control" placeholder="City" value={form.city} onChange={handleChange} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Monthly Rent (₹)</label>
                  <input name="price" type="number" className="form-control" placeholder="e.g. 15000" value={form.price} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Property Type</label>
                  <select name="propertyType" className="form-control" value={form.propertyType} onChange={handleChange}>
                    <option value="apartment">Apartment</option>
                    <option value="house">House</option>
                    <option value="studio">Studio</option>
                    <option value="villa">Villa</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Bedrooms</label>
                  <input name="bedrooms" type="number" className="form-control" value={form.bedrooms} onChange={handleChange} min="1" />
                </div>
                <div className="form-group">
                  <label>Bathrooms</label>
                  <input name="bathrooms" type="number" className="form-control" value={form.bathrooms} onChange={handleChange} min="1" />
                </div>
              </div>
              <div className="form-group">
                <label>Image URL (optional)</label>
                <input name="image" className="form-control" placeholder="https://example.com/image.jpg" value={form.image} onChange={handleChange} />
              </div>
              <button type="submit" className="btn btn-primary">Add Property</button>
            </form>
          </div>
        )}
        <h2 className="section-title">My Properties</h2>
        {properties.length > 0 ? (
          <div className="table-container mb-3">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>City</th>
                  <th>Price</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {properties.map(prop => (
                  <tr key={prop.id}>
                    <td><a href={`/properties/${prop.id}`}>{prop.title}</a></td>
                    <td>{prop.city}</td>
                    <td>₹{Number(prop.price).toLocaleString()}</td>
                    <td>{prop.propertyType}</td>
                    <td><span className={`badge badge-${prop.status}`}>{prop.status}</span></td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(prop.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state mb-3"><p>You haven't added any properties yet.</p></div>
        )}
        <h2 className="section-title">Bookings</h2>
        {bookings.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Tenant</th>
                  <th>Dates</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(booking => (
                  <tr key={booking.id}>
                    <td>{booking.Property ? booking.Property.title : 'N/A'}</td>
                    <td>{booking.tenant ? booking.tenant.name : 'N/A'}</td>
                    <td>{booking.startDate} → {booking.endDate}</td>
                    <td>₹{Number(booking.totalAmount).toLocaleString()}</td>
                    <td><span className={`badge badge-${booking.status}`}>{booking.status}</span></td>
                    <td>
                      {booking.status === 'pending' && (
                        <div className="actions-row">
                          <button
                            className="btn btn-success btn-sm"
                            onClick={async () => {
                              const token = localStorage.getItem('token');
                              await fetch(`${API}/bookings/${booking.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                                body: JSON.stringify({ status: 'confirmed' })
                              });
                              setBookings(bookings.map(b => b.id === booking.id ? { ...b, status: 'confirmed' } : b));
                            }}
                          >Confirm</button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={async () => {
                              const token = localStorage.getItem('token');
                              await fetch(`${API}/bookings/${booking.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                                body: JSON.stringify({ status: 'cancelled' })
                              });
                              setBookings(bookings.map(b => b.id === booking.id ? { ...b, status: 'cancelled' } : b));
                            }}
                          >Cancel</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state"><p>No bookings yet.</p></div>
        )}
      </div>
    </>
  );
}
