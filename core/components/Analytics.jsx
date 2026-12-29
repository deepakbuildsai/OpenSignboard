'use client';

import { useEffect, useState } from 'react';

/** Loads Google Analytics only after the visitor agrees. The answer is remembered on their device. */
export default function Analytics({ id }) {
  const [choice, setChoice] = useState('loading');

  useEffect(() => {
    try { setChoice(localStorage.getItem('analytics') || 'ask'); } catch { setChoice('no'); }
  }, []);

  useEffect(() => {
    if (choice !== 'yes' || document.getElementById('ga')) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id);
    document.head.append(Object.assign(document.createElement('script'), { id: 'ga', async: true, src: `https://www.googletagmanager.com/gtag/js?id=${id}` }));
  }, [choice, id]);

  if (choice !== 'ask') return null;
  const answer = (value) => { localStorage.setItem('analytics', value); setChoice(value); };
  return (
    <section className="consent" aria-label="Visitor statistics">
      <p>May we count your visit with Google Analytics? It helps us improve this website.</p>
      <button type="button" onClick={() => answer('no')}>No</button>
      <button type="button" onClick={() => answer('yes')}>Yes</button>
    </section>
  );
}
