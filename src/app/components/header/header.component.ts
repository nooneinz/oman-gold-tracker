import { Component, HostListener } from '@angular/core';
import { I18nService, Lang } from '../../core/i18n.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  open = false;

  readonly links = [
    { href: '#top', key: 'x.nav.home' },
    { href: '#prices', key: 'x.nav.prices' },
    { href: '#calculator', key: 'x.nav.calc' },
    { href: '#chart', key: 'x.nav.chart' },
    { href: '#history', key: 'x.nav.history' },
  ];

  constructor(private readonly i18n: I18nService) {}

  get lang(): Lang {
    return this.i18n.current;
  }

  toggle(event: Event): void {
    event.stopPropagation();
    this.open = !this.open;
  }

  setLang(lang: Lang): void {
    this.i18n.set(lang);
  }

  /** The accessibility widget (assets/a11y/widget.js) listens for this event. */
  openA11y(): void {
    this.open = false;
    window.dispatchEvent(new CustomEvent('a11y-widget:open'));
  }

  @HostListener('document:click')
  @HostListener('document:keydown.escape')
  close(): void {
    this.open = false;
  }
}
