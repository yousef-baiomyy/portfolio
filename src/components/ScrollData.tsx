import { useEffect } from 'react';

/**
 * ScrollData — small data-themed animations as you scroll.
 * Each section gets a thin "data link" across its top edge. When the section
 * comes into view the link draws itself, a stage label types in
 * ("stage 03 · about · loaded"), and a few packets keep flowing along it
 * while it is on screen. Pure CSS animation, toggled by IntersectionObserver.
 * With reduced motion the line just shows, with no movement.
 */

const STAGES: [string, string][] = [
  ['pipeline', 'pipeline'],
  ['about', 'about'],
  ['work', 'work'],
  ['skills', 'skills'],
  ['certifications', 'certifications'],
  ['contact', 'contact'],
];

export default function ScrollData() {
  useEffect(() => {
    const added: HTMLElement[] = [];
    const targets: HTMLElement[] = [];

    STAGES.forEach(([id, name], i) => {
      const sec = document.getElementById(id);
      if (!sec || sec.querySelector(':scope > .data-link')) return;
      const link = document.createElement('div');
      link.className = 'data-link';
      link.setAttribute('aria-hidden', 'true');
      link.innerHTML =
        '<i class="dl-line"></i>' +
        '<b class="dl-packet"></b><b class="dl-packet"></b><b class="dl-packet"></b>' +
        `<span class="dl-label">stage ${String(i + 1).padStart(2, '0')} · ${name} <em>· loaded</em></span>`;
      if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
      sec.prepend(link);
      added.push(link);
      targets.push(sec);
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const link = (e.target as HTMLElement).querySelector(':scope > .data-link');
          if (!link) continue;
          if (e.isIntersecting) link.classList.add('is-in', 'is-live');
          else link.classList.remove('is-live');
        }
      },
      { rootMargin: '0px 0px -18% 0px', threshold: 0 }
    );
    targets.forEach((t) => io.observe(t));

    return () => {
      io.disconnect();
      added.forEach((el) => el.remove());
    };
  }, []);

  return null;
}
