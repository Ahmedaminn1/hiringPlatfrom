/**
 * Market salaries in Egypt, monthly EGP, from two public salary guides (read December 2026). Survey estimates, not offers.
 * Not the same basis: cvpromaker states take-home pay; mafeshsho8l states pay before tax and insurance.
 */
export const CVPRO = { name: 'CVProMaker', href: 'https://www.cvpromaker.com/salaries/egypt' };
export const MAFESH = { name: 'mafeshsho8l', href: 'https://mafeshsho8l.com/salary-guide-egypt' };
export const MARKET_SALARIES: { title: string; junior: [number, number]; mid: [number, number]; source: typeof CVPRO }[] = [
  { title: 'Frontend Developer', junior: [8000, 19000], mid: [15000, 34000], source: CVPRO },
  { title: 'Backend Developer', junior: [10000, 24000], mid: [21000, 44000], source: CVPRO },
  { title: 'Mobile Developer', junior: [9000, 20000], mid: [17000, 47000], source: CVPRO },
  { title: 'DevOps Engineer', junior: [12000, 22000], mid: [20000, 45000], source: CVPRO },
  { title: 'UI / UX Designer', junior: [8000, 17000], mid: [15000, 35000], source: CVPRO },
  { title: 'Data / Analytics', junior: [10000, 20000], mid: [18000, 38000], source: CVPRO },
  { title: 'Digital Marketing Specialist', junior: [6000, 12000], mid: [14000, 28000], source: MAFESH },
  { title: 'Accountant', junior: [6000, 10000], mid: [12000, 22000], source: MAFESH },
  { title: 'HR Specialist', junior: [6000, 11000], mid: [13000, 25000], source: MAFESH },
  { title: 'Sales Representative', junior: [5000, 10000], mid: [12000, 25000], source: MAFESH },
  { title: 'Customer Support', junior: [4500, 8000], mid: [9000, 16000], source: MAFESH },
];
