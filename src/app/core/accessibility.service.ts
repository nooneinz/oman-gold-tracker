import { Injectable } from '@angular/core';
import { ThemeService, ThemeMode } from './theme.service';

/**
 * Bridges the accessibility widget (src/assets/a11y/widget.js) with the app's own
 * theme service, so the widget's "Dark" button drives the real app theme (and the
 * widget follows the header toggle). The widget's language button only switches the
 * widget's own UI language, since the page content is Arabic-only.
 */
@Injectable({ providedIn: 'root' })
export class AccessibilityService {
  constructor(private readonly theme: ThemeService) {
    window.addEventListener('a11y-widget:theme', (e) => {
      const mode = (e as CustomEvent<ThemeMode>).detail;
      if (mode !== this.theme.current) {
        this.theme.set(mode);
      }
    });
  }
}
