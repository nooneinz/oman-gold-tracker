import { Component, HostListener } from '@angular/core';
import { A11yReaderService } from '../../features/accessibility/a11y-reader.service';
import { A11yUiService } from '../../features/accessibility/a11y-ui.service';

const LONG_PRESS_MS = 650;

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

  private pressTimer?: ReturnType<typeof setTimeout>;
  private longPressed = false;

  constructor(private readonly ui: A11yUiService, private readonly reader: A11yReaderService) {}

  toggle(event: Event): void {
    event.stopPropagation();
    if (this.longPressed) { this.longPressed = false; return; } // the press already did its job
    this.open = !this.open;
  }

  openSettings(): void {
    this.open = false;
    this.ui.open('root');
  }

  /** Long-press on the coin = reader mode on/off (the phone shortcut). */
  pressStart(): void {
    this.longPressed = false;
    clearTimeout(this.pressTimer);
    this.pressTimer = setTimeout(() => {
      this.longPressed = true;
      this.open = false;
      this.reader.toggle();
    }, LONG_PRESS_MS);
  }

  pressEnd(): void {
    clearTimeout(this.pressTimer);
  }

  @HostListener('document:click')
  @HostListener('document:keydown.escape')
  close(): void {
    this.open = false;
  }
}
