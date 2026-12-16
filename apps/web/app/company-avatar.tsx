/** The company's initial, or its logo when the API says the job has one (verified company, listed, not confidential). */
export function CompanyAvatar({ jobId, name, hasLogo }: { jobId: string; name: string; hasLogo?: boolean }) {
  if (hasLogo) {
    return (
      <span className="avatar has-logo" aria-hidden="true">
        <img src={`/logo/${jobId}`} alt="" width={48} height={48} loading="lazy" />
      </span>
    );
  }
  return (
    <span className="avatar" aria-hidden="true">
      {name.trim().charAt(0)}
    </span>
  );
}
