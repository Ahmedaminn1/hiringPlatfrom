'use client';

import { useState } from 'react';
import styles from './home.module.css';

const steps = [
  ['سجّل الدخول برقم هاتفك', 'استخدم رقم هاتفك لتسجيل الدخول ومتابعة طلباتك.'],
  ['قدّم على الوظيفة المناسبة', 'اطّلع على تفاصيل الوظيفة وأجب عن أسئلة الشركة وأرسل طلبك.'],
  ['تابع حالة طلبك', 'تابع حالة طلبك وتحكّم في بياناتك.'],
];

export function HowItWorksSteps() {
  const [moved, setMoved] = useState<boolean[]>([false, false, false]);
  return <ol>{steps.map(([title, description], index) => <li key={title} className={moved[index] ? styles.numberMoved : undefined} onMouseEnter={() => setMoved((current) => current.map((value, i) => i === index ? !value : value))}><strong>{title}</strong><p>{description}</p></li>)}</ol>;
}
