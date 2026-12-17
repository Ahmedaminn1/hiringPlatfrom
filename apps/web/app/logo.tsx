/** The compact Wuzzafny mark (the W with two dots): shown on narrow screens and in the footer. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return <img className="logo-mark" src="/wuzzafny-mark.webp" alt="" aria-hidden="true" width={size} height={size} />;
}

/** The full Wuzzafny wordmark from the design system, for the header on wider screens. */
export function Wordmark({ height = 32 }: { height?: number }) {
  return <img className="wordmark" src="/wuzzafny-logo.webp" alt="وظفني" height={height} style={{ height, width: 'auto' }} />;
}
