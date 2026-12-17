'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './home.module.css';

export function ScissorsCoupon({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const started = useRef(false);
  const running = useRef(false);
  const hovered = useRef(false);
  const sound = useRef<HTMLAudioElement | null>(null);

  function getSound() {
    if (!sound.current) { sound.current = new Audio('/audio/scissor.mp3'); sound.current.loop = true; }
    return sound.current;
  }
  function stopCutting() {
    running.current = false;
    if (!sound.current) return;
    sound.current.pause();
    sound.current.currentTime = 0;
  }
  useEffect(() => {
    const unlockSound = () => {
      const audio = getSound();
      if (running.current && hovered.current) { audio.muted = false; void audio.play().catch(() => {}); return; }
      if (started.current) return;
      audio.muted = true;
      void audio.play().then(() => { if (!running.current) { audio.pause(); audio.currentTime = 0; } audio.muted = false; }).catch(() => { audio.muted = false; });
    };
    document.addEventListener('pointerdown', unlockSound);
    document.addEventListener('keydown', unlockSound);
    return () => {
      document.removeEventListener('pointerdown', unlockSound);
      document.removeEventListener('keydown', unlockSound);
      if (sound.current) { sound.current.pause(); sound.current.currentTime = 0; }
    };
  }, []);

  function startCutting() {
    hovered.current = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (started.current) { if (running.current && sound.current?.paused) void sound.current.play().catch(() => {}); return; }
    started.current = true;
    running.current = true;
    setActive(true);
    const audio = getSound();
    audio.muted = false;
    void audio.play().catch(() => {});
  }
  return <div className={`${styles.companyCoupon} ${active ? styles.cutActive : ''}`} onPointerEnter={(event) => { if (event.pointerType !== 'touch') startCutting(); }} onPointerLeave={(event) => { if (event.pointerType !== 'touch') { hovered.current = false; if (running.current) sound.current?.pause(); } }}>
    <span className={styles.cutTrace} aria-hidden="true"><i /><i /><i /><i /></span>
    <button type="button" className={styles.cutLabel} onClick={startCutting} aria-label="تشغيل تأثير قص الجريدة">قُص هنا</button>
    <span className={styles.scissors} aria-hidden="true" onAnimationEnd={(event) => { if (event.target === event.currentTarget) stopCutting(); }}><span className={styles.scissorsSprite} /></span>
    {children}
  </div>;
}
