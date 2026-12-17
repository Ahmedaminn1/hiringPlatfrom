'use client';

import { useEffect, useState } from 'react';
import styles from './sent-letter.module.css';

export function SentLetter({ sender, message }: { sender: string; message: string }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setVisible(false); return; }
    const timer = window.setTimeout(() => setVisible(false), 6200);
    return () => window.clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return <div className={styles.overlay} aria-hidden="true">
    <div className={styles.scene}>
      <div className={styles.letter} dir="rtl">
        <div className={styles.writing}>
          <p className={styles.greeting}>تحية طيبة وبعد،</p>
          <p className={styles.body}>{message}</p>
          <div className={styles.signature}><p>مع تحياتي،</p><p>المرسل: {sender}</p><p>المرسل إليه: فريق وظفني</p></div>
        </div>
        <span className={styles.stamp}>وظفني</span>
      </div>
      <div className={styles.envelope}><span className={styles.postage}>بريد<br />وظفني</span></div>
    </div>
  </div>;
}
