'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    router.push('/login');
  };
  const isActive = (path) => pathname === path ? 'active' : '';
  return (
    <nav className="navbar">
      <Link href="/" className="navbar-brand">🏠 RentEase</Link>
      <div className="navbar-links">
        <Link href="/properties" className={isActive('/properties')}>Properties</Link>
        {!user ? (
          <>
            <Link href="/login" className={isActive('/login')}>Login</Link>
            <Link href="/register" className={isActive('/register')}>Register</Link>
          </>
        ) : (
          <>
            {user.role === 'tenant' && (
              <>
                <Link href="/dashboard" className={isActive('/dashboard')}>Dashboard</Link>
                <Link href="/bookings" className={isActive('/bookings')}>Bookings</Link>
                <Link href="/payments" className={isActive('/payments')}>Payments</Link>
                <Link href="/maintenance" className={isActive('/maintenance')}>Maintenance</Link>
              </>
            )}
            {user.role === 'owner' && (
              <>
                <Link href="/dashboard/owner" className={isActive('/dashboard/owner')}>Dashboard</Link>
                <Link href="/bookings" className={isActive('/bookings')}>Bookings</Link>
                <Link href="/maintenance" className={isActive('/maintenance')}>Maintenance</Link>
              </>
            )}
            {user.role === 'admin' && (
              <>
                <Link href="/admin" className={isActive('/admin')}>Admin Panel</Link>
                <Link href="/bookings" className={isActive('/bookings')}>Bookings</Link>
              </>
            )}
            <button onClick={handleLogout}>Logout ({user.name})</button>
          </>
        )}
      </div>
    </nav>
  );
}
