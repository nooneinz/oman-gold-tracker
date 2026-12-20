import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/** What is actually shown. */
export type ThemeMode = 'light' | 'dark';
/** What the user picked: a fixed theme, or "auto" = follow the device. */
export type ThemePreference = ThemeMode | 'auto';

const STORAGE_KEY = 'gold-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  private readonly prefSubject = new BehaviorSubject<ThemePreference>(this.readPreference());
  private readonly themeSubject = new BehaviorSubject<ThemeMode>(this.resolve(this.prefSubject.value));
  readonly preference$ = this.prefSubject.asObservable();
  readonly theme$ = this.themeSubject.asObservable();

  constructor() {
    this.apply(this.themeSubject.value);
    // In "auto" the theme follows the device live (e.g. night mode switching on).
    this.media?.addEventListener?.('change', () => {
      if (this.prefSubject.value === 'auto') { this.update(); }
    });
  }

  get current(): ThemeMode {
    return this.themeSubject.value;
  }

  get preference(): ThemePreference {
    return this.prefSubject.value;
  }

  toggle(): void {
    this.set(this.current === 'dark' ? 'light' : 'dark');
  }

  set(pref: ThemePreference): void {
    this.prefSubject.next(pref);
    try {
      localStorage.setItem(STORAGE_KEY, pref);
    } catch {
      /* storage unavailable, ignore */
    }
    this.update();
  }

  private update(): void {
    const mode = this.resolve(this.prefSubject.value);
    this.themeSubject.next(mode);
    this.apply(mode);
  }

  private resolve(pref: ThemePreference): ThemeMode {
    return pref === 'auto' ? (this.media?.matches ? 'dark' : 'light') : pref;
  }

  private apply(mode: ThemeMode): void {
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }

  private readPreference(): ThemePreference {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'auto') { return saved; }
    } catch {
      /* ignore */
    }
    // The identity is dark-first (black + gold): new visitors get dark until they choose otherwise.
    return 'dark';
  }
}
