'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import PropertyCard from '@/components/PropertyCard';
const API = 'http://localhost:5000/api';
export default function HomePage() {
  const [properties, setProperties] = useState([]);
  useEffect(() => {
    fetch(`${API}/properties`)
      .then(res => res.json())
      .then(data => setProperties(data.slice(0, 6))) 
      .catch(err => console.log('Error fetching properties:', err));
  }, []);
  return (
    <>
      <Navbar />
      <div className="container">
        <div className="hero">
          <h1>Find Your Perfect Rental Home</h1>
          <p>Browse hundreds of properties, book instantly, and manage your rentals — all in one place.</p>
          <a href="/properties" className="btn btn-primary">🔍 Browse Properties</a>
        </div>
        <h2 className="section-title">Featured Properties</h2>
        {properties.length > 0 ? (
          <div className="card-grid">
            {properties.map(property => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="icon">🏘️</div>
            <p>No properties yet. Owners can add properties from their dashboard!</p>
          </div>
        )}
        <div className="mt-3">
          <h2 className="section-title">Why Choose RentEase?</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">🔍</div>
              <div className="stat-label">Easy Property Search</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">📅</div>
              <div className="stat-label">Instant Booking</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">💳</div>
              <div className="stat-label">Secure Payments</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">🔧</div>
              <div className="stat-label">Maintenance Tracking</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
