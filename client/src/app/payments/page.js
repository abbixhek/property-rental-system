'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
const API = 'http://localhost:5000/api';
export default function PaymentsPage() {
  const router = useRouter();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.push('/login'); return; }
    fetch(`${API}/payments`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setPayments(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);
  const totalPaid = payments
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
  if (loading) return <><Navbar /><div className="container"><div className="loading">Loading payments...</div></div></>;
  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>Payment History</h1>
          <p>Track all your rental payments</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{payments.length}</div>
            <div className="stat-label">Total Payments</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">₹{totalPaid.toLocaleString()}</div>
            <div className="stat-label">Total Paid</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{payments.filter(p => p.status === 'completed').length}</div>
            <div className="stat-label">Successful</div>
          </div>
        </div>
        {payments.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Property</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Reference</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(payment => (
                  <tr key={payment.id}>
                    <td>{payment.paymentDate}</td>
                    <td>
                      {payment.Booking && payment.Booking.Property
                        ? payment.Booking.Property.title
                        : 'N/A'}
                    </td>
                    <td>₹{Number(payment.amount).toLocaleString()}</td>
                    <td>{payment.paymentMethod}</td>
                    <td><span className={`badge badge-${payment.status}`}>{payment.status}</span></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {payment.stripePaymentId || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="icon">💳</div>
            <p>No payments yet.</p>
          </div>
        )}
      </div>
    </>
  );
}
