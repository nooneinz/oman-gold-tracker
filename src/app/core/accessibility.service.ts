import { Injectable } from '@angular/core';
import { ThemeService, ThemeMode } from './theme.service';
import { I18nService, Lang } from './i18n.service';

/**
 * Bridges the accessibility widget (src/assets/a11y/widget.js) with the app's own
 * theme service, so the widget's "Dark" button drives the real app theme (and the
 * widget follows the header toggle). The widget's language button also switches the
 * site language, and the widget follows the language chosen in the settings menu.
 */
@Injectable({ providedIn: 'root' })
export class AccessibilityService {
  constructor(private readonly theme: ThemeService, private readonly i18n: I18nService) {
    window.addEventListener('a11y-widget:lang', (e) => {
      const lang = (e as CustomEvent<Lang>).detail;
      if (lang !== this.i18n.current) {
        this.i18n.set(lang);
      }
    });
    window.addEventListener('a11y-widget:theme', (e) => {
      const mode = (e as CustomEvent<ThemeMode>).detail;
      if (mode !== this.theme.current) {
        this.theme.set(mode);
      }
    });
  }
}
