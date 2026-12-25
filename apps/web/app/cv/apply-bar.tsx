'use client';

import { useEffect, useState } from 'react';
import { useT } from '../../lib/i18n/client';
import { MIcon } from '../material-icons';

/** On a phone, the way back to the form once it has been scrolled past. */
export function ApplyBar() {
  const t = useT();
  const [away, setAway] = useState(false);
  useEffect(() => {
    const card = document.getElementById('cv-card');
    if (!card) return;
    const seen = new IntersectionObserver(([e]) => setAway(Boolean(e && !e.isIntersecting && e.boundingClientRect.bottom < 0)));
    seen.observe(card);
    return () => seen.disconnect();
  }, []);
  return (
    <a href="#apply" className="cvp-stick" data-shown={away || undefined} inert={!away}>
      <span>{t('سيب الـ CV في دقيقتين')}</span>
      <MIcon name="arrow_back" size={22} />
    </a>
  );
}
