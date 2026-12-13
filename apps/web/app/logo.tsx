/** The وظفني mark: the letter و as a person's head and shoulders, with an amber spark for the "hired" moment. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="logo-g" x1="8" y1="4" x2="56" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#14a398" />
          <stop offset="1" stopColor="#0b5a54" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#logo-g)" />
      <circle cx="35" cy="26" r="9" fill="none" stroke="#fff" strokeWidth="6" />
      <path d="M43 30c1 9-3 17-12 20-4 1.4-8 1-11-1" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <circle cx="49" cy="14" r="4.5" fill="#f5b83d" />
    </svg>
  );
}
