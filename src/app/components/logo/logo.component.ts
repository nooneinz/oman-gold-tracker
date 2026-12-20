import { Component, Input } from '@angular/core';

let uid = 0;

/**
 * Brand mark: a small gold mithqal coin, the same coin as the hero (milled rim,
 * dotted ring and the two-square star engraved in the middle).
 */
@Component({
  selector: 'app-logo',
  template: `
    <svg viewBox="0 0 64 64" [style.width.px]="size * 1.9" [style.height.px]="size * 1.9" role="img" aria-label="GoldOMR">
      <defs>
        <radialGradient [attr.id]="id + 'f'" cx="36%" cy="30%" r="78%">
          <stop offset="0" stop-color="#FFF4CF" />
          <stop offset=".38" stop-color="#EBC57E" />
          <stop offset=".75" stop-color="#C08A33" />
          <stop offset="1" stop-color="#8A5A17" />
        </radialGradient>
        <linearGradient [attr.id]="id + 'r'" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FCE7B0" />
          <stop offset=".5" stop-color="#A8701F" />
          <stop offset="1" stop-color="#6B430E" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="31" [attr.fill]="'url(#' + id + 'r)'" />
      <circle cx="32" cy="32" r="27.5" [attr.fill]="'url(#' + id + 'f)'" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="#7A5218" stroke-opacity=".55" stroke-width="1.3" stroke-dasharray=".1 2.6" stroke-linecap="round" />
      <g fill="none" stroke="#6E4813" stroke-opacity=".85" stroke-linejoin="round">
        <rect x="21" y="21" width="22" height="22" stroke-width="1.7" />
        <rect x="21" y="21" width="22" height="22" stroke-width="1.7" transform="rotate(45 32 32)" />
        <circle cx="32" cy="32" r="7.5" stroke-width="1.5" />
        <circle cx="32" cy="32" r="3.6" stroke-width="1" />
      </g>
      <circle cx="32" cy="32" r="1.6" fill="#6E4813" fill-opacity=".85" />
      <ellipse cx="24" cy="18" rx="12" ry="5" fill="#fff" fill-opacity=".22" transform="rotate(-30 24 18)" />
    </svg>`
})
export class LogoComponent {
  @Input() size = 20;
  /** Kept for template compatibility; the coin reads well on dark and light. */
  @Input() tone: 'auto' | 'light' = 'auto';
  readonly id = `coin${++uid}`;
}
