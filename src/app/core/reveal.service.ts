import { Injectable, NgZone } from '@angular/core';

/**
 * Scroll-triggered entrance motion for every text block and icon below the hero.
 * Elements get `.rv` (hidden) and then `.rv-in` when they scroll into view, with a
 * small stagger among siblings. New nodes (table rows, loaded cards) are picked up
 * by a MutationObserver. Skipped entirely for prefers-reduced-motion.
 */
const TEXT = 'h1,h2,h3,p,label,th,td,select,input,button,a,dt,dd,li,kbd,small';
const ICON = 'svg,img';

@Injectable({ providedIn: 'root' })
export class RevealService {
  private io?: IntersectionObserver;

  constructor(private readonly zone: NgZone) {}

  start(): void {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.zone.runOutsideAngular(() => {
      this.io = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.classList.add('rv-in');
          this.io!.unobserve(el);
        }
      }, { threshold: 0.01 });

      const scan = () => this.scan();
      scan();
      new MutationObserver(() => requestAnimationFrame(scan)).observe(document.body, { childList: true, subtree: true });
    });
  }

  private scan(): void {
    const scopes = document.querySelectorAll<HTMLElement>('main > :not(app-hero), app-hero section:not(#top), app-footer');
    scopes.forEach(scope => {
      scope.querySelectorAll<HTMLElement>(`${TEXT},${ICON},.soft-card`).forEach(el => {
        if (el.classList.contains('rv') || el.closest('.skel-wrap, [data-no-reveal]')) return;
        // animate the outermost text element only, not every nested span
        if (!el.matches(ICON) && !el.classList.contains('soft-card') && el.parentElement?.closest(TEXT) && scope.contains(el.parentElement.closest(TEXT))) return;
        const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
        const i = Math.min(siblings.indexOf(el), 8);
        el.style.setProperty('--rv-d', `${Math.max(0, i) * 60}ms`);
        el.classList.add('rv', el.matches(ICON) ? 'rv-icon' : el.classList.contains('soft-card') ? 'rv-card' : 'rv-text');
        this.io!.observe(el);
      });
    });
  }
}
