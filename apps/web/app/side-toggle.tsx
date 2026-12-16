'use client';

import { useEffect, useState } from 'react';

const KEY = 'side-collapsed';

/** Opens and closes the signed-in menu. The choice is kept on this device; the page itself never moves because of it. */
export function SideToggle({ openLabel, closeLabel }: { openLabel: string; closeLabel: string }) {
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(KEY) === '1');
    } catch {
      /* private mode: it just starts open */
    }
  }, []);
  useEffect(() => {
    document.querySelector('.shell')?.setAttribute('data-collapsed', collapsed ? 'true' : 'false');
  }, [collapsed]);
  return (
    <button
      type="button"
      className="side-toggle"
      aria-expanded={!collapsed}
      aria-label={collapsed ? openLabel : closeLabel}
      title={collapsed ? openLabel : closeLabel}
      onClick={() => {
        const next = !collapsed;
        setCollapsed(next);
        try {
          localStorage.setItem(KEY, next ? '1' : '0');
        } catch {
          /* not kept */
        }
      }}
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </button>
  );
}
