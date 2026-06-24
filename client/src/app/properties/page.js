'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import PropertyCard from '@/components/PropertyCard';
const API = 'http://localhost:5000/api';
export default function PropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  // Fetch properties with filters
  const fetchProperties = async () => {
    setLoading(true);
    try {
      // Build query string from filter values
      const params = new URLSearchParams();
      if (city) params.append('city', city);
      if (propertyType) params.append('propertyType', propertyType);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (bedrooms) params.append('bedrooms', bedrooms);
      const res = await fetch(`${API}/properties?${params.toString()}`);
      const data = await res.json();
      setProperties(data);
    } catch (err) {
      console.log('Error:', err);
    }
    setLoading(false);
  };
  useEffect(() => {
    fetchProperties();
  }, []);
  const handleSearch = (e) => {
    e.preventDefault();
    fetchProperties();
  };
  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>Browse Properties</h1>
          <p>Find your ideal rental property using filters below</p>
        </div>
        <form onSubmit={handleSearch} className="filter-bar">
          <div className="form-group">
            <label>City</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Mumbai"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Type</label>
            <select
              className="form-control"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="apartment">Apartment</option>
              <option value="house">House</option>
              <option value="studio">Studio</option>
              <option value="villa">Villa</option>
            </select>
          </div>
          <div className="form-group">
            <label>Min Price</label>
            <input
              type="number"
              className="form-control"
              placeholder="₹0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Max Price</label>
            <input
              type="number"
              className="form-control"
              placeholder="₹100000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Bedrooms</label>
            <select
              className="form-control"
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
            >
              <option value="">Any</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
            </select>
          </div>
          <div className="form-group">
            <label>&nbsp;</label>
            <button type="submit" className="btn btn-primary btn-full">🔍 Search</button>
          </div>
        </form>
        {loading ? (
          <div className="loading">Loading properties...</div>
        ) : properties.length > 0 ? (
          <>
            <p className="mb-2" style={{ color: 'var(--text-secondary)' }}>
              Showing {properties.length} properties
            </p>
            <div className="card-grid">
              {properties.map(property => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <div className="icon">🏠</div>
            <p>No properties found matching your criteria.</p>
          </div>
        )}
      </div>
    </>
  );
}
