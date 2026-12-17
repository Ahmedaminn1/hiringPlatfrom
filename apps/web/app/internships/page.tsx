import { ApiError } from '../../lib/api';
import { getPublicInternships, getPublicPrograms } from '../../lib/internships';
import { InternshipBrowser } from './internship-browser';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'التدريب المدفوع — وظفني' };

export default async function PublicInternships() {
  try {
    const [programs, places] = await Promise.all([getPublicPrograms(), getPublicInternships()]);
    if (!programs.ok || !places.ok) return <InternshipBrowser programs={[]} places={[]} unavailable />;
    return <InternshipBrowser programs={programs.data} places={places.data} />;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return <InternshipBrowser programs={[]} places={[]} failed />;
  }
}
