/** Sorts work experience newest first: jobs still going, then by when they ended, then by when they started ("2025-09" sorts as text). */
export function newestFirst(a: { from: string; to?: string | null }, b: { from: string; to?: string | null }): number {
  return (b.to || '9999').localeCompare(a.to || '9999') || b.from.localeCompare(a.from);
}
