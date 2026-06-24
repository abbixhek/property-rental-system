'use client';
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
const API = 'http://localhost:5000/api';
export default function PropertyDetailPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingMsg, setBookingMsg] = useState('');
  const [bookingError, setBookingError] = useState('');
  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  // Load user and property data
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) setUser(JSON.parse(userData));
    fetch(`${API}/properties/${id}`)
      .then(res => res.json())
      .then(data => {
        setProperty(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);
  const handleBooking = async (e) => {
    e.preventDefault();
    setBookingMsg('');
    setBookingError('');
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    try {
      const res = await fetch(`${API}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ propertyId: id, startDate, endDate })
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.message);
        return;
      }
      setBookingMsg('Booking created successfully! Total: ₹' + data.booking.totalAmount);
    } catch (err) {
      setBookingError('Failed to create booking.');
    }
  };
  const handleReview = async (e) => {
    e.preventDefault();
    setReviewMsg('');
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    try {
      const res = await fetch(`${API}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ propertyId: id, rating, comment })
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewMsg(data.message);
        return;
      }
      setReviewMsg('Review added!');
      setComment('');
      // Reload property to show new review
      const updatedProp = await fetch(`${API}/properties/${id}`).then(r => r.json());
      setProperty(updatedProp);
    } catch (err) {
      setReviewMsg('Failed to add review.');
    }
  };
  if (loading) return <><Navbar /><div className="container"><div className="loading">Loading property...</div></div></>;
  if (!property) return <><Navbar /><div className="container"><div className="empty-state"><p>Property not found.</p></div></div></>;
  return (
    <>
      <Navbar />
      <div className="container">
        <div className="property-detail">
          {/* Left: Property Info */}
          <div>
            <div className="property-detail-image">
              {property.image ? (
                <img src={property.image} alt={property.title} />
              ) : '🏢'}
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              {property.title}
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              📍 {property.address}, {property.city}
            </p>
            <div className="property-info-grid">
              <div className="property-info-item">
                <div className="info-value">₹{Number(property.price).toLocaleString()}</div>
                <div className="info-label">Monthly Rent</div>
              </div>
              <div className="property-info-item">
                <div className="info-value">{property.bedrooms}</div>
                <div className="info-label">Bedrooms</div>
              </div>
              <div className="property-info-item">
                <div className="info-value">{property.bathrooms}</div>
                <div className="info-label">Bathrooms</div>
              </div>
            </div>
            <div className="card mt-2">
              <h3 className="mb-1">Description</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                {property.description || 'No description provided.'}
              </p>
            </div>
            {property.owner && (
              <div className="card mt-2">
                <h3 className="mb-1">Owner Details</h3>
                <p>👤 {property.owner.name}</p>
                <p style={{ color: 'var(--text-secondary)' }}>📧 {property.owner.email}</p>
                {property.owner.phone && <p style={{ color: 'var(--text-secondary)' }}>📞 {property.owner.phone}</p>}
              </div>
            )}
            <div className="mt-3">
              <h2 className="section-title">
                Reviews ({property.Reviews ? property.Reviews.length : 0})
              </h2>
              {property.Reviews && property.Reviews.length > 0 ? (
                property.Reviews.map(review => (
                  <div key={review.id} className="review-card">
                    <div className="review-header">
                      <span className="name">
                        {review.reviewer ? review.reviewer.name : 'User'}
                      </span>
                      <span className="stars">
                        {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                      </span>
                    </div>
                    <p className="review-comment">{review.comment}</p>
                  </div>
                ))
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>No reviews yet.</p>
              )}
              {user && user.role === 'tenant' && (
                <div className="card mt-2">
                  <h3 className="mb-1">Write a Review</h3>
                  {reviewMsg && <div className="alert alert-info">{reviewMsg}</div>}
                  <form onSubmit={handleReview}>
                    <div className="form-group">
                      <label>Rating</label>
                      <div className="stars-input">
                        {[1, 2, 3, 4, 5].map(star => (
                          <span
                            key={star}
                            className={star <= rating ? 'active' : ''}
                            onClick={() => setRating(star)}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Comment</label>
                      <textarea
                        className="form-control"
                        placeholder="Share your experience..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary">Submit Review</button>
                  </form>
                </div>
              )}
            </div>
          </div>
          {/* Right: Booking Sidebar */}
          <div className="booking-sidebar">
            <div className="booking-card">
              <div className="price-display">
                ₹{Number(property.price).toLocaleString()} <span>/ month</span>
              </div>
              <span className={`badge badge-${property.status}`}>{property.status}</span>
              {user ? (
                <form onSubmit={handleBooking} className="mt-2">
                  {bookingMsg && <div className="alert alert-success">{bookingMsg}</div>}
                  {bookingError && <div className="alert alert-error">{bookingError}</div>}
                  <div className="form-group">
                    <label>Start Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>End Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-full">
                    📅 Book Now
                  </button>
                </form>
              ) : (
                <div className="mt-2">
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    Login to book this property
                  </p>
                  <a href="/login" className="btn btn-primary btn-full">Login to Book</a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
