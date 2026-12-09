import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The public site is view + download only. Users sign up inside the mobile app.
  // To bring the web workspace back, remove the /app redirects below.
  async redirects() {
    return [
      { source: '/login', destination: '/admin/login', permanent: false },
      { source: '/signup', destination: '/', permanent: false },
      { source: '/app', destination: '/', permanent: false },
      { source: '/app/:path*', destination: '/', permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default config;
