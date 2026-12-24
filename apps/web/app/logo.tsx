/** The compact Wuzzafny mark (a head over a tick, on a dark circle): shown on narrow screens and in the footer. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return <img className="logo-mark" src="/wuzzafny-tick.png" alt="" aria-hidden="true" width={size} height={size} />;
}

/** The full Wuzzafny wordmark: one image per theme, the stylesheet shows the one that fits. */
export function Wordmark({ height = 32 }: { height?: number }) {
  const style = { height, width: 'auto' };
  // The files are 384x97; both sizes given, so the header does not move while the picture loads.
  const width = Math.round((height * 384) / 97);
  return (
    <>
      <img className="wordmark wordmark-light" src="/wuzzafny-logo.png" alt="وظفني" width={width} height={height} style={style} />
      <img
        className="wordmark wordmark-dark"
        src="/wuzzafny-logo-dark.png"
        alt=""
        aria-hidden="true"
        width={width}
        height={height}
        style={style}
      />
    </>
  );
}
