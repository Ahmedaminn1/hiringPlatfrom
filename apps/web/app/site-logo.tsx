import { useId } from 'react';

/** The mark of the site a profile link points to, read from its address. Decorative: the link's name or text says where it goes. */
const MARKS: [string, string[], string][] = [
  [
    'linkedin',
    ['linkedin.com', 'lnkd.in'],
    'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.83v1.54h.05c.53-1 1.84-2.06 3.78-2.06 4.04 0 4.79 2.66 4.79 6.12V21h-4v-5.01c0-1.19-.02-2.73-1.66-2.73-1.66 0-1.92 1.3-1.92 2.64V21h-4z',
  ],
  [
    'github',
    ['github.com', 'github.io'],
    'M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .5z',
  ],
  [
    'facebook',
    ['facebook.com', 'fb.com'],
    'M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.8-4.67 4.53-4.67 1.31 0 2.69.23 2.69.23v2.96h-1.52c-1.49 0-1.96.93-1.96 1.88V12h3.33l-.53 3.47h-2.8v8.38A12 12 0 0 0 24 12z',
  ],
  [
    'instagram',
    ['instagram.com'],
    'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.5 5.3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z',
  ],
  [
    'youtube',
    ['youtube.com', 'youtu.be'],
    'M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6z',
  ],
  [
    'x',
    ['x.com', 'twitter.com'],
    'M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z',
  ],
  [
    'behance',
    ['behance.net'],
    'M1 5h6.2c2.2 0 3.7 1.2 3.7 3.2 0 1.3-.6 2.2-1.7 2.8 1.5.4 2.3 1.6 2.3 3.1 0 2.3-1.8 3.9-4.3 3.9H1zm2.6 2.3v2.8h3.1c.9 0 1.5-.5 1.5-1.4s-.6-1.4-1.5-1.4zm0 4.9v3.5h3.3c1.1 0 1.8-.7 1.8-1.8s-.7-1.7-1.8-1.7zM14.8 6h5.4v1.6h-5.4zm2.8 3c3 0 5 2.1 5 5.2v.7h-7.4c.1 1.4 1.1 2.3 2.5 2.3 1 0 1.8-.5 2.100-1.3h2.600c-.5 2.100-2.3 3.400-4.7 3.400-3 0-5.100-2.100-5.100-5.100S14.6 9 17.6 9zm-2.400 4.100h4.700c-.1-1.300-1-2.100-2.300-2.100s-2.200.8-2.400 2.100z',
  ],
  [
    'dribbble',
    ['dribbble.com'],
    'M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm7.2 5.1a9 9 0 0 1 1.8 5.1c-2.200-.4-4.200-.4-6-.1l-.8-1.900c2-.8 3.700-1.900 5-3.100zM12 3c2.100 0 4.100.8 5.600 2-1.1 1.1-2.600 2-4.400 2.700A38 38 0 0 0 10 3.200c.6-.1 1.3-.2 2-.2zM7.800 4a42 42 0 0 1 3.200 4.400c-2.200.6-4.800.9-7.700.9A9 9 0 0 1 7.800 4zM3 12v-.7c3.300 0 6.400-.4 8.9-1.2l.7 1.500c-3.500 1.1-6.300 3.400-8 6.100A9 9 0 0 1 3 12zm3.100 7.100c1.400-2.500 4-4.700 7.300-5.600a37 37 0 0 1 1.7 6.900A9 9 0 0 1 6.100 19.1zm10.9.3a41 41 0 0 0-1.6-6.400c1.6-.2 3.400-.2 5.5.3a9 9 0 0 1-3.900 6.1z',
  ],
];

const GLOBE =
  'M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm6.9 6h-3a17 17 0 0 0-1.4-3.6A9 9 0 0 1 18.9 7zM12 3.1c.8 1.1 1.500 2.400 1.900 3.900h-3.800c.4-1.500 1.1-2.800 1.9-3.9zM3.3 14a9 9 0 0 1 0-4h3.4a17 17 0 0 0 0 4zm1.8 3h3a17 17 0 0 0 1.4 3.6A9 9 0 0 1 5.1 17zm3-10h-3a9 9 0 0 1 4.4-3.600A17 17 0 0 0 8.1 7zM12 20.9c-.8-1.1-1.500-2.400-1.900-3.900h3.800c-.4 1.500-1.1 2.800-1.900 3.900zM14.300 15H9.7a15 15 0 0 1 0-6h4.6a15 15 0 0 1 0 6zm.2 5.600a17 17 0 0 0 1.4-3.600h3a9 9 0 0 1-4.4 3.600zM17.300 14a17 17 0 0 0 0-4h3.4a9 9 0 0 1 0 4z';

/** Which site an address belongs to and what to draw for it; anything unknown is a globe. */
export function markFor(url: string): { name: string; d: string } {
  let host = '';
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    // Not an address: the globe.
  }
  const found = MARKS.find(([, hosts]) => hosts.some((h) => host === h || host.endsWith(`.${h}`)));
  return found ? { name: found[0], d: found[2] } : { name: 'web', d: GLOBE };
}

/** The sites' own colours are in globals.css, so the black marks can turn white in the dark theme. */
export function SiteLogo({ url, size = 20 }: { url: string; size?: number }) {
  const { name, d } = markFor(url);
  const gradient = useId();
  return (
    <svg
      className={`site-logo site-logo-${name}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {name === 'instagram' ? (
        <>
          <defs>
            <linearGradient id={gradient} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#feda75" />
              <stop offset="0.3" stopColor="#fa7e1e" />
              <stop offset="0.55" stopColor="#d62976" />
              <stop offset="0.8" stopColor="#962fbf" />
              <stop offset="1" stopColor="#4f5bd5" />
            </linearGradient>
          </defs>
          <path d={d} fill={`url(#${gradient})`} />
        </>
      ) : name === 'linkedin' ? (
        // LinkedIn's mark is white letters on its blue square.
        <>
          <rect width="24" height="24" rx="4" />
          <path d={d} fill="#fff" transform="translate(3.4 3) scale(0.72)" />
        </>
      ) : name === 'youtube' ? (
        <>
          <path d="M8 7h9v10H8z" fill="#fff" />
          <path d={d} />
        </>
      ) : (
        <path d={d} />
      )}
    </svg>
  );
}
