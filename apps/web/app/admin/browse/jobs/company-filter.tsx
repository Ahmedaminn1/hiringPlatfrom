'use client';

/** The list reloads as soon as a company is picked; without scripts the button does it. */
export function CompanyFilter({
  action,
  q,
  picked,
  label,
  all,
  apply,
  options,
}: {
  action: string;
  q: string;
  picked: string;
  label: string;
  all: string;
  apply: string;
  options: { id: string; text: string }[];
}) {
  return (
    <form action={action} method="get" className="adm-company-filter">
      {q ? <input type="hidden" name="q" value={q} /> : null}
      <label htmlFor="company">{label}</label>
      {/* The key makes the box follow the address after a navigation. */}
      <select key={picked} id="company" name="company" defaultValue={picked} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.text}
          </option>
        ))}
      </select>
      <noscript>
        <button type="submit" className="button secondary">
          {apply}
        </button>
      </noscript>
    </form>
  );
}
