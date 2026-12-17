'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AccountMenu } from '../../app/account-menu';
import { NotificationBell } from '../../app/notification-bell';
import styles from './home.module.css';

let pageTurnSound: HTMLAudioElement | undefined;
let turnSoundPlaying = false;
let pendingTurn: { layer: HTMLElement; destination: string; timeout: number } | undefined;

const links = [
  { href: '/jobs', label: 'الوظائف', english: 'Jobs' },
  { href: '/internships', label: 'التدريب', english: 'Internships' },
  { href: '/freelance', label: 'عمل حر', english: 'Freelance' },
  { href: '/me/applications', label: 'طلباتي', english: 'My applications' },
];

export function NewspaperNav({ signedIn, offers, interviews }: { signedIn: boolean; offers: number; interviews: number }) {
  const path = usePathname();
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  useEffect(() => { if (localStorage.getItem('wuzzafny-language') === 'en') setLanguage('en'); }, []);
  function selectLanguage(value: 'ar' | 'en') { localStorage.setItem('wuzzafny-language', value); document.cookie = `wuzzafny_language=${value}; Path=/; Max-Age=31536000; SameSite=Lax`; setLanguage(value); window.location.reload(); }
  const previous = useRef(path);
  const order = ['/', ...links.map((link) => link.href), '/login'];
  const indexFor = (value: string) => { const index = order.findIndex((item) => item !== '/' && (value === item || value.startsWith(`${item}/`))); return value === '/' ? 0 : index < 0 ? order.length : index; };

  function prepareTurn(backward: boolean, destination: string) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const paper = document.querySelector<HTMLElement>('[data-newspaper]');
    if (!paper) return;
    const rect = paper.getBoundingClientRect();
    const layer = document.createElement('div');
    layer.className = `${styles.turnLayer ?? ''} ${backward ? styles.turnBackward ?? '' : ''}`;
    layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    Object.assign(layer.style, { left: `${rect.left}px`, width: `${rect.width}px` });
    const copy = paper.cloneNode(true) as HTMLElement;
    Object.assign(copy.style, { width: `${rect.width}px`, maxWidth: 'none', margin: '0', position: 'absolute', top: `${rect.top}px`, left: '0' });
    layer.append(copy);
    const footer = document.querySelector<HTMLElement>('body > footer.foot');
    if (footer) {
      const footerRect = footer.getBoundingClientRect();
      const footerCopy = footer.cloneNode(true) as HTMLElement;
      Object.assign(footerCopy.style, { position: 'absolute', top: `${footerRect.top}px`, left: `${footerRect.left - rect.left}px`, width: `${footerRect.width}px`, maxWidth: 'none', margin: '0' });
      layer.append(footerCopy);
    }
    if (pendingTurn) { window.clearTimeout(pendingTurn.timeout); pendingTurn.layer.remove(); }
    layer.style.animationPlayState = 'paused';
    document.body.append(layer);
    const timeout = window.setTimeout(() => { layer.remove(); if (pendingTurn?.layer === layer) pendingTurn = undefined; }, 30000);
    pendingTurn = { layer, destination, timeout };
  }

  useEffect(() => {
    const preloadSound = () => {
      if (pageTurnSound) return;
      const audio = new Audio('/audio/newspaper-turn.mp3');
      pageTurnSound = audio;
      audio.preload = 'auto';
      // Mobile browsers require audio to be unlocked during a user gesture.
      audio.muted = true;
      void audio.play().then(() => {
        if (!turnSoundPlaying) { audio.pause(); audio.currentTime = 0; }
        audio.muted = false;
      }).catch(() => { audio.muted = false; });
    };
    const onPop = () => { prepareTurn(indexFor(location.pathname) < indexFor(previous.current), location.pathname); };
    const onLinkClick = (event: globalThis.MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest('a');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const destination = new URL(link.href, window.location.href);
      if (destination.origin !== window.location.origin || destination.pathname === window.location.pathname) return;
      prepareTurn(indexFor(destination.pathname) < indexFor(window.location.pathname), destination.pathname);
    };
    window.addEventListener('popstate', onPop);
    document.addEventListener('pointerdown', preloadSound, { once: true });
    document.addEventListener('keydown', preloadSound, { once: true });
    document.addEventListener('click', onLinkClick, true);
    return () => { window.removeEventListener('popstate', onPop); document.removeEventListener('pointerdown', preloadSound); document.removeEventListener('keydown', preloadSound); document.removeEventListener('click', onLinkClick, true); };
  }, []);
  useEffect(() => {
    previous.current = path;
    if (!pendingTurn || pendingTurn.destination !== path) return;
    const { layer, timeout } = pendingTurn;
    pendingTurn = undefined;
    window.clearTimeout(timeout);
    pageTurnSound ??= new Audio('/audio/newspaper-turn.mp3');
    turnSoundPlaying = true;
    pageTurnSound.currentTime = 0;
    void pageTurnSound.play().catch(() => {});
    requestAnimationFrame(() => { layer.style.animationPlayState = 'running'; });
    window.setTimeout(() => layer.remove(), 1000);
  }, [path]);

  return <nav className={styles.newspaperNav} aria-label="أقسام الجريدة">
    <Link href="/" aria-current={path === '/' ? 'page' : undefined}>{language === 'en' ? 'Home' : 'الرئيسية'}</Link>
    {links.map(({ href, label, english }) => <Link key={href} href={href} aria-current={path === href || path.startsWith(`${href}/`) ? 'page' : undefined}>{language === 'en' ? english : label}</Link>)}
    <span className={styles.navSpacer} />
    {signedIn && <NotificationBell offers={offers} interviews={interviews} />}
    {signedIn ? <AccountMenu offers={offers} interviews={interviews} /> : <><Link className={styles.navLogin} href="/login">{language === 'en' ? 'Sign in' : 'تسجيل الدخول'}</Link><Link className={styles.navSignup} href="/login?new=1">{language === 'en' ? 'Create account' : 'إنشاء حساب'}</Link></>}
    <div className={styles.languageSwitch} role="group" aria-label="Language / اللغة" title="English navigation only / الترجمة تقتصر حاليًا على القائمة">
      <button type="button" lang="ar" aria-pressed={language === 'ar'} onClick={() => selectLanguage('ar')}>عربي</button>
      <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => selectLanguage('en')}>EN</button>
    </div>
  </nav>;
}
