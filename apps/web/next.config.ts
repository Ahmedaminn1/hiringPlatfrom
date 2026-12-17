import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Temporary shared preview tunnels; keep development assets limited to these hosts.
  allowedDevOrigins: ['usually-rehab-anniversary-ministers.trycloudflare.com', 'optimize-guru-edmonton-handled.trycloudflare.com', 'conferencing-voters-societies-frame.trycloudflare.com'],
  // Verification documents are uploaded through a server action (5 MB each, plus the multipart wrapping).
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
};

export default config;
