/** A row of figures under a page title: the number large, its name small. */
export function Figures({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="adm-figures">
      {items.map((i) => (
        <div key={i.label}>
          <dd>{i.value}</dd>
          <dt>{i.label}</dt>
        </div>
      ))}
    </dl>
  );
}

/** A figure in a list row: alone in its column on a wide screen, with its name beside it on a phone. */
export function Figure({ label, value }: { label: string; value: string }) {
  return (
    <span className="adm-num">
      <span className="adm-label">{label}: </span>
      {value}
    </span>
  );
}

export const ROW = 'adm-row';
export const HEAD = 'adm-th';
