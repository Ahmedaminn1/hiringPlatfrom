/** Small line icons for the side menus. Decorative: the link text always carries the meaning. */
const PATHS = {
  grid: 'M3 3h8v8H3zM13 3h8v5h-8zM13 11h8v10h-8zM3 14h8v7H3z',
  briefcase: 'M3 7h18v13H3zM9 7V4h6v3M3 13h18',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  chat: 'M4 4h16v12H9l-5 4z',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  building: 'M4 21V3h10v18M14 9h6v12M8 7h2M8 11h2M8 15h2M3 21h18',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5',
  cap: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5',
  sliders: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4',
  clipboard: 'M8 4h8v3H8zM6 5H5v16h14V5h-1M9 12h6M9 16h6',
  clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',
  chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  users: 'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3.5 3-6 6-6s6 2.5 6 6M16 5a3 3 0 010 6M21 20c0-2.5-1.5-4.5-4-5.5',
  card: 'M3 3h18v18H3zM8 11a2 2 0 100-4 2 2 0 000 4zM5 17c.5-2 5.5-2 6 0M14 9h4M14 13h4',
  award: 'M12 14a5 5 0 100-10 5 5 0 000 10zM8.5 13.5L7 21l5-3 5 3-1.5-7.5',
  eyeoff: 'M3 3l18 18M10.5 6.2A9 9 0 0121 12a13 13 0 01-2.5 3.2M6.3 7.5A13 13 0 003 12s3.5 6 9 6a9 9 0 003.5-.7',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  wallet: 'M3 6h18v12H3zM3 10h18M7 15h4',
  link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1',
  bell: 'M6 16v-5a6 6 0 1112 0v5l2 2H4zM10 21h4',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  logout: 'M10 21H4V3h6M16 7l5 5-5 5M21 12H9',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  pin: 'M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      className="icon"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
