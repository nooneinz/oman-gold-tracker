import { Component, Input } from '@angular/core';

/**
 * GoldOMR mark: a gold coin (mithqal) holding the eight-pointed star found in
 * Omani carved wood and plasterwork. Single gold colour, no gradients.
 */
@Component({
  selector: 'app-logo',
  template: `
    <span class="inline-flex items-center gap-2.5" dir="ltr">
      <svg viewBox="0 0 64 64" [style.width.px]="size * 1.6" [style.height.px]="size * 1.6" fill="none"
        [attr.stroke]="tone === 'light' ? '#E8C48A' : 'var(--gold)'" stroke-linejoin="round" aria-hidden="true">
        <circle cx="32" cy="32" r="28.5" stroke-width="2.6" />
        <circle cx="32" cy="32" r="24" stroke-width="1.1" />
        <rect x="19" y="19" width="26" height="26" stroke-width="2.4" />
        <rect x="19" y="19" width="26" height="26" stroke-width="2.4" transform="rotate(45 32 32)" />
        <circle cx="32" cy="32" r="4.2" [attr.fill]="tone === 'light' ? '#E8C48A' : 'var(--gold)'" stroke="none" />
      </svg>
      <span class="flex flex-col leading-none" [class.text-white]="tone === 'light'" [class.text-ink]="tone !== 'light'">
        <span class="flex items-baseline gap-1">
          <span class="font-semibold" [style.font-size.px]="size * 1.05">Gold</span>
          <span class="font-medium tracking-[0.16em] text-gold" [style.font-size.px]="size * 0.62">OMR</span>
        </span>
        <span class="mt-1 font-medium opacity-75" dir="rtl" [style.font-size.px]="size * 0.6">ذهب عُمان</span>
      </span>
    </span>
  `,
})
export class LogoComponent {
  @Input() size = 20;
  @Input() tone: 'auto' | 'light' = 'auto';
}
