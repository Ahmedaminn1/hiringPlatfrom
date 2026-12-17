'use client';
import { useEffect, useState } from 'react';
import { numberLabel } from '../../lib/labels';
import styles from './freelance.module.css';

export function ClosingCountdown({ expiresAt }: { expiresAt: string }) {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setRemaining(new Date(expiresAt).getTime() - Date.now());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);
  if (remaining === null || !Number.isFinite(remaining) || remaining > 3 * 24 * 60 * 60 * 1000) return null;
  if (remaining <= 0) return <span className={styles.closing}>انتهى وقت التقديم</span>;
  const total = Math.floor(remaining / 1000);
  const d = Math.floor(total / 86400);
  const h = Math.floor(total % 86400 / 3600);
  const m = Math.floor(total % 3600 / 60);
  const seconds = total % 60;
  return <span className={styles.closing}>ينتهي التقديم خلال {d > 0 && `${numberLabel(d)} يوم · `}{numberLabel(h)}س {numberLabel(m)}د {numberLabel(seconds)}ث</span>;
}
