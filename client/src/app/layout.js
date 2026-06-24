import './globals.css';
export const metadata = {
  title: 'RentEase — Property Rental Management System',
  description: 'Find, book, and manage rental properties easily. A platform for tenants, owners, and admins.',
};
export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="">{children}</body>
    </html>
  );
}
