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
  { title: 'Software Engineer', junior: [10000, 22000], mid: [18000, 42000], source: CVPRO },
  { title: 'Full-Stack Developer', junior: [9000, 20000], mid: [17000, 38000], source: CVPRO },
  { title: 'QA / Testing Engineer', junior: [8000, 16000], mid: [15000, 35000], source: CVPRO },
  { title: 'Cybersecurity', junior: [8000, 18000], mid: [17000, 40000], source: CVPRO },
  { title: 'Data Scientist / ML Engineer', junior: [12000, 22000], mid: [30000, 55000], source: MAFESH },
  { title: 'Product Manager', junior: [15000, 25000], mid: [35000, 60000], source: MAFESH },
  { title: 'Marketing Manager', junior: [9000, 16000], mid: [20000, 38000], source: MAFESH },
  { title: 'Content Creator / Copywriter', junior: [5000, 10000], mid: [12000, 22000], source: MAFESH },
  { title: 'Financial Analyst', junior: [9000, 15000], mid: [18000, 35000], source: MAFESH },
  { title: 'Auditor', junior: [8000, 14000], mid: [16000, 30000], source: MAFESH },
  { title: 'Doctor (Resident)', junior: [5000, 9000], mid: [12000, 25000], source: MAFESH },
  { title: 'Pharmacist', junior: [5000, 9000], mid: [10000, 18000], source: MAFESH },
  { title: 'Nurse', junior: [4000, 7000], mid: [8000, 14000], source: MAFESH },
  { title: 'Civil Engineer', junior: [7000, 12000], mid: [15000, 30000], source: MAFESH },
  { title: 'Mechanical Engineer', junior: [7000, 12000], mid: [14000, 28000], source: MAFESH },
  { title: 'Electrical Engineer', junior: [7000, 12000], mid: [14000, 28000], source: MAFESH },
  { title: 'Teacher / Tutor', junior: [3500, 6500], mid: [7000, 15000], source: MAFESH },
  { title: 'Lawyer', junior: [5000, 9000], mid: [12000, 25000], source: MAFESH },
];
