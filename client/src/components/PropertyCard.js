'use client';
import Link from 'next/link';
export default function PropertyCard({ property }) {
  return (
    <Link href={`/properties/${property.id}`} style={{ textDecoration: 'none' }}>
      <div className="property-card" id={`property-card-${property.id}`}>
        <div className="property-card-image">
          {property.image ? (
            <img src={property.image} alt={property.title} />
          ) : (
            '🏢'
          )}
        </div>
        <div className="property-card-body">
          <h3>{property.title}</h3>
          <div className="location">📍 {property.city}, {property.address}</div>
          <div className="price">
            ₹{Number(property.price).toLocaleString()} <span>/ month</span>
          </div>
          <div className="property-card-meta">
            <span>🛏️ {property.bedrooms} Beds</span>
            <span>🚿 {property.bathrooms} Baths</span>
            <span>🏷️ {property.propertyType}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
