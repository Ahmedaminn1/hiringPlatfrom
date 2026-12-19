import type { ReactNode } from 'react';
import './screens.css';

// The design screens bring their own look (inline styles); this only restores the two base rules the designs assumed.
export default function ScreensLayout({ children }: { children: ReactNode }) {
  return <div className="design-screen">{children}</div>;
}
