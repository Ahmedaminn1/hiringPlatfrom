import type { CSSProperties } from 'react';

// The designs build some inline styles as strings at render time; this turns such a string into a React style object.
export function css(text: string): CSSProperties {
  const style: Record<string, string> = {};
  let depth = 0;
  let part = '';
  const parts: string[] = [];
  for (const ch of text) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) {
      parts.push(part);
      part = '';
    } else part += ch;
  }
  parts.push(part);
  for (const decl of parts) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const key = decl.slice(0, i).trim();
    const value = decl.slice(i + 1).trim();
    if (!key) continue;
    style[key.startsWith('--') ? key : key.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = value;
  }
  return style as CSSProperties;
}
