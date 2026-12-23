import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Verification documents are uploaded through a server action (5 MB each, plus the multipart wrapping).
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
  // The session cookies are Secure: on plain http the browser drops them, so a sign-in there is forgotten on the next page.
  // Named by host, so localhost and the tests keep working over http.
  redirects: async () => [
    {
      source: '/:path*',
      has: [
        { type: 'host', value: 'wuzzafny.com' },
        { type: 'header', key: 'x-forwarded-proto', value: 'http' },
      ],
      destination: 'https://wuzzafny.com/:path*',
      permanent: true,
    },
  ],
};

export default config;
