import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {
  A11yState, COLOR_MATRICES, DEFAULT_STATE, LEVEL_MAX, SIZE_MAX, SIZE_MIN, SIZE_STEP
} from './a11y.models';

const STORAGE_KEY = 'gold-a11y';
const SVG_NS = 'http://www.w3.org/2000/svg';
const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

/**
 * Single source of truth for every accessibility preference. It persists them and
 * applies them to the page (font size, spacing, contrast, colour filters, calm mode).
 * Theme (dark/light) and language are NOT stored here: ThemeService / I18nService own them.
 */
@Injectable({ providedIn: 'root' })
export class A11yStateService {
  private readonly subject = new BehaviorSubject<A11yState>(this.load());
  readonly state$ = this.subject.asObservable();
  private styleEl!: HTMLStyleElement;

  constructor() {
    this.installDom();
    this.apply();
    // The responsive root font size can change with the viewport: re-derive the scaled size.
    let timer: ReturnType<typeof setTimeout>;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(() => this.value.size !== SIZE_MIN && this.apply(), 200);
    });
  }

  get value(): A11yState {
    return this.subject.value;
  }

  patch(change: Partial<A11yState>): void {
    this.subject.next({ ...this.value, ...change });
    this.save();
    this.apply();
  }

  /** Move a stepped setting up (+1) or down (-1) within its limits. */
  step(key: 'size' | 'letter' | 'line', direction: 1 | -1): void {
    if (key === 'size') {
      this.patch({ size: clamp(this.value.size + direction * SIZE_STEP, SIZE_MIN, SIZE_MAX) });
    } else {
      this.patch({ [key]: clamp(this.value[key] + direction, 0, LEVEL_MAX) } as Partial<A11yState>);
    }
  }

  reset(): void {
    this.patch({ ...DEFAULT_STATE });
  }

  private load(): A11yState {
    try {
      return { ...DEFAULT_STATE, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
    } catch {
      return { ...DEFAULT_STATE };
    }
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.value));
    } catch {
      /* storage blocked: preferences just won't persist */
    }
  }

  private installDom(): void {
    // Reuse existing nodes so a second instance (tests, hot reload) never stacks duplicates.
    document.getElementById('a11y-style')?.remove();
    document.getElementById('a11y-filters')?.remove();
    this.styleEl = document.createElement('style');
    this.styleEl.id = 'a11y-style';
    document.head.appendChild(this.styleEl);

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.id = 'a11y-filters';
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    svg.innerHTML = '<defs>' + Object.entries(COLOR_MATRICES).map(([id, m]) =>
      `<filter id="a11y-${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${m}"/></filter>`
    ).join('') + '</defs>';
    document.body.appendChild(svg);
  }

  /** Reflect the current state onto the document. */
  private apply(): void {
    const s = this.value;
    const root = document.documentElement;

    // Scale from the page's own responsive base size so media-query sizing is preserved.
    root.style.fontSize = '';
    if (s.size !== SIZE_MIN) {
      const base = parseFloat(getComputedStyle(root).fontSize) || 16;
      root.style.fontSize = (base * s.size / 100) + 'px';
    }

    const css: string[] = [];
    const filters: string[] = [];
    if (s.filter !== 'none') { filters.push(`url(#a11y-${s.filter})`); }
    if (s.contrast === 'invert') { filters.push('invert(1)'); }
    if (s.calm) { filters.push('saturate(.75)'); }
    if (filters.length) { css.push(`html{filter:${filters.join(' ')}!important}`); }

    if (s.contrast === 'high') {
      css.push('html,body,body *{background-color:#000!important;background-image:none!important;color:#ffeb3b!important;border-color:#ffeb3b!important;text-shadow:none!important;box-shadow:none!important}' +
        'body a,body a *{color:#00e5ff!important;text-decoration:underline!important}' +
        'body img,body video{filter:contrast(1.2)}');
    }
    if (s.letter) { css.push(`body *{letter-spacing:${s.letter * 0.04}em!important;word-spacing:${s.letter * 0.08}em!important}`); }
    if (s.line) { css.push(`body *{line-height:${1.5 + s.line * 0.3}!important}`); }
    if (s.bold) { css.push('body,body *{font-weight:700!important}'); }
    if (s.dyslexia) {
      css.push('body *{font-family:"Atkinson Hyperlegible","Comic Sans MS",Verdana,Tahoma,sans-serif!important;letter-spacing:.06em!important;word-spacing:.18em!important;line-height:1.9!important;text-align:start!important;font-style:normal!important}');
    }
    if (s.calm) {
      css.push('*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}');
      document.querySelectorAll('video').forEach(v => { try { v.pause(); } catch { /* ignore */ } });
    }
    if (s.links) {
      css.push('a{background:#fff59d!important;color:#000!important;text-decoration:underline!important;outline:2px solid #000!important;outline-offset:1px}');
    }
    // A clearly visible focus ring for keyboard users, always on.
    css.push(':focus-visible{outline:3px solid #ff9f1c!important;outline-offset:3px!important}');

    root.toggleAttribute('data-a11y-calm', s.calm); // lets the site's own animations stand down
    this.styleEl.textContent = css.join('\n');
  }
}
