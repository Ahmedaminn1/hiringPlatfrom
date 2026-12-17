const paths = [
  'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z M9 11h.01M12 11h.01M15 11h.01',
  'M4 20l4-1 11-11-3-3L5 16z M14 6l3 3',
  'M5 6h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z M16 10l5-3v10l-5-3',
  'M3 10v4l11 5V5L3 10z M14 8.5a4 4 0 0 1 0 7 M7 15l1 5h3l-1-4',
  'M8 5h8a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3M9.5 15l1.5-6 1.5 6M10 13h2M15 9v6',
  'M4.5 4h15A1.5 1.5 0 0 1 21 5.5v9A1.5 1.5 0 0 1 19.5 16h-15A1.5 1.5 0 0 1 3 14.5v-9A1.5 1.5 0 0 1 4.5 4z M8 20h8M12 16v4',
  'M3 7h18v13H3zM9 7V4h6v3M3 13h18',
] as const;

export function CategoryIcon({ index }: { index: number }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={paths[index]} /></svg>;
}
