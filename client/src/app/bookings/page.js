'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
const API = 'http://localhost:5000/api';
export default function BookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token) { router.push('/login'); return; }
    if (userData) setUser(JSON.parse(userData));
    fetch(`${API}/bookings`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setBookings(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);
  const handlePayment = async (booking) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API}/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          bookingId: booking.id,
          amount: booking.totalAmount,
          paymentMethod: 'stripe'
        })
      });
      const data = await res.json();
      if (res.ok) {
        alert('Payment successful!');
        setBookings(bookings.map(b =>
          b.id === booking.id ? { ...b, status: 'confirmed' } : b
        ));
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert('Payment failed.');
    }
  };
  if (loading) return <><Navbar /><div className="container"><div className="loading">Loading bookings...</div></div></>;
  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>My Bookings</h1>
          <p>View and manage your property bookings</p>
        </div>
        {bookings.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(booking => (
                  <tr key={booking.id}>
                    <td>
                      {booking.Property ? (
                        <a href={`/properties/${booking.Property.id}`}>{booking.Property.title}</a>
                      ) : 'N/A'}
                    </td>
                    <td>{booking.startDate}</td>
                    <td>{booking.endDate}</td>
                    <td>₹{Number(booking.totalAmount).toLocaleString()}</td>
                    <td><span className={`badge badge-${booking.status}`}>{booking.status}</span></td>
                    <td>
                      {user && user.role === 'tenant' && booking.status === 'pending' && (
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handlePayment(booking)}
                        >
                          💳 Pay Now
                        </button>
                      )}
                      {booking.status === 'confirmed' && (
                        <span style={{ color: 'var(--success)' }}>✓ Paid</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="icon">📅</div>
            <p>No bookings found.</p>
          </div>
        )}
      </div>
    </>
  );
}
