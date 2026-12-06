import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { AuthProvider } from '@/components/AuthProvider';

export const metadata = {
  title: 'ShiftLink — Part-time shifts near you',
  description:
    'ShiftLink is a location-based shift marketplace in Pakistan. Students and workers find nearby shifts; businesses find reliable help fast.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f6f8ff',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Inter font loaded by the browser. If offline, a system font is used instead. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans">
        <AuthProvider>
          <Navbar />
          <main className="min-h-screen pt-20">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
