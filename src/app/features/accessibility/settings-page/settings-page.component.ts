import { ChangeDetectionStrategy, Component, ElementRef, ViewChild } from '@angular/core';
import { combineLatest, map, Observable, shareReplay } from 'rxjs';
import { A11yStateService } from '../a11y-state.service';
import { A11ySpeechService } from '../a11y-speech.service';
import { A11yReaderService, A11Y_UI_ATTR } from '../a11y-reader.service';
import { A11yUiService } from '../a11y-ui.service';
import {
  A11yState, ColorFilter, Contrast, KEYBOARD_SHORTCUTS, LEVEL_MAX, POINTER_SHORTCUTS, SettingsView,
  SIZE_MAX, SIZE_MIN, SLEEP_OPTIONS, VIEW_TITLES
} from '../a11y.models';
import { ChoiceOption } from '../ui/setting-choice.component';
import { SelectOption } from '../ui/setting-select.component';
import { I18nService, Lang } from '../../../core/i18n.service';
import { ThemePreference, ThemeService } from '../../../core/theme.service';

/**
 * The full-page settings area (Apple-style): a root list, then one page per topic.
 * It only wires services to the reusable setting rows; no logic lives in the template.
 */
@Component({
  selector: 'app-settings-page',
  templateUrl: './settings-page.component.html',
  styleUrls: ['./settings-page.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SettingsPageComponent {
  readonly uiAttr = A11Y_UI_ATTR;
  @ViewChild('closeBtn') closeBtn?: ElementRef<HTMLButtonElement>;

  readonly open$ = this.ui.open$;
  private prevDepth = 1;
  /** Current page plus the direction we moved, so pages can slide the way the user navigated. */
  private readonly nav$ = this.ui.stack$.pipe(
    map(s => {
      const dir = s.length >= this.prevDepth ? 'fwd' : 'back';
      this.prevDepth = s.length;
      return { view: s[s.length - 1], dir };
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );
  readonly view$: Observable<SettingsView> = this.nav$.pipe(map(n => n.view));
  /** One-item list: *ngFor re-creates the page element on every change, restarting its slide animation. */
  readonly pages$ = this.nav$.pipe(map(n => [n]));
  readonly canGoBack$ = this.ui.stack$.pipe(map(s => s.length > 1));
  readonly title$ = this.view$.pipe(map(v => VIEW_TITLES[v]));
  readonly state$ = this.state.state$;
  readonly lang$ = this.i18n.lang$;
  readonly theme$ = this.theme.preference$;
  readonly status$ = this.speech.status$;
  /** Everything the voice page needs, in one stream so the template subscribes once. */
  readonly voiceOptions$ = combineLatest([this.speech.voicesChanged$, this.i18n.lang$]).pipe(
    map(() => ({ ar: this.toOptions('ar'), en: this.toOptions('en') }))
  );

  readonly keyboardShortcuts = KEYBOARD_SHORTCUTS;
  readonly pointerShortcuts = POINTER_SHORTCUTS;
  readonly sizeMin = SIZE_MIN;
  readonly sizeMax = SIZE_MAX;
  readonly levelMax = LEVEL_MAX;
  readonly speechSupported = this.speech.supported;
  readonly version = '1.0';
  readonly repoUrl = 'https://github.com/nooneinz/oman-gold-tracker';

  constructor(
    private readonly ui: A11yUiService,
    private readonly state: A11yStateService,
    private readonly speech: A11ySpeechService,
    private readonly reader: A11yReaderService,
    private readonly i18n: I18nService,
    private readonly theme: ThemeService
  ) {
    // Move focus into the page when it opens so keyboard and screen-reader users land inside it.
    this.ui.open$.subscribe(open => { if (open) { setTimeout(() => this.closeBtn?.nativeElement.focus(), 60); } });
  }

  // ---- option lists (labels come from translations at render time) ----
  appearanceOptions(t: (k: string) => string): Array<ChoiceOption<ThemePreference>> {
    return [
      { value: 'dark', label: t('a.dark') },
      { value: 'light', label: t('a.light') },
      { value: 'auto', label: t('a.auto.theme') }
    ];
  }

  contrastOptions(t: (k: string) => string): Array<ChoiceOption<Contrast>> {
    return [
      { value: 'none', label: t('a.c.none') },
      { value: 'high', label: t('a.c.high') },
      { value: 'invert', label: t('a.c.invert') }
    ];
  }

  filterOptions(t: (k: string) => string): Array<ChoiceOption<ColorFilter>> {
    return [
      { value: 'none', label: t('a.f.none'), swatch: 'conic-gradient(#e53935,#fdd835,#43a047,#1e88e5,#e53935)' },
      { value: 'protan', label: t('a.f.protan'), description: t('a.f.protan.d'), swatch: 'conic-gradient(#8a7a2b,#c9b84a,#6b7fa8,#3a5aa0,#8a7a2b)' },
      { value: 'deutan', label: t('a.f.deutan'), description: t('a.f.deutan.d'), swatch: 'conic-gradient(#9a7a30,#d0b64a,#7f84a8,#3d55a0,#9a7a30)' },
      { value: 'tritan', label: t('a.f.tritan'), description: t('a.f.tritan.d'), swatch: 'conic-gradient(#d44,#e08a9a,#3aa0a0,#5a8a8a,#d44)' },
      { value: 'mono', label: t('a.f.mono'), description: t('a.f.mono.d'), swatch: 'linear-gradient(135deg,#eee,#555)' }
    ];
  }

  languageOptions(): Array<ChoiceOption<Lang>> {
    return [{ value: 'ar', label: 'العربية' }, { value: 'en', label: 'English' }];
  }

  sleepOptions(t: (k: string) => string): Array<ChoiceOption<number>> {
    return SLEEP_OPTIONS.map(m => ({ value: m, label: t(m ? `a.sleep.${m}` : 'a.sleep.off') }));
  }

  // ---- actions ----
  go(view: SettingsView): void { this.ui.push(view); }
  back(): void { this.ui.back(); }
  close(): void { this.ui.close(); }
  patch(change: Partial<A11yState>): void { this.state.patch(change); }
  step(key: 'size' | 'letter' | 'line', direction: 1 | -1): void { this.state.step(key, direction); }
  setTheme(mode: ThemePreference): void { this.theme.set(mode); }
  setLang(lang: Lang): void { this.i18n.set(lang); }
  setReader(on: boolean): void { this.reader.setOn(on, false); }

  /** Start reading the whole page. The page closes first so the reader bar's controls are reachable. */
  readWholePage(): void {
    this.ui.close();
    setTimeout(() => this.reader.readPage(), 150);
  }

  /** Forget every saved preference on this device (accessibility, theme, language) and start fresh. */
  clearSaved(t: (k: string) => string): void {
    this.speech.stop();
    this.state.reset();
    this.theme.set('dark');
    this.i18n.set('ar');
    ['gold-a11y', 'gold-theme', 'gold-lang'].forEach(k => { try { localStorage.removeItem(k); } catch { /* ignore */ } });
    this.ui.say(t('a.clear.done'));
  }

  testVoice(t: (k: string) => string): void {
    this.speech.speak(t('a.test.text'));
  }

  reset(t: (k: string) => string): void {
    this.speech.stop();
    this.state.reset();
    this.ui.say(t('a.reset.done'));
  }

  /** Translate helper handed to option builders (their labels depend on the active language). */
  readonly trFn = (key: string): string => this.i18n.translate(key);

  private toOptions(lang: 'ar' | 'en'): SelectOption[] {
    return this.speech.voices(lang).map(v => ({ value: v.name, label: v.name }));
  }
}
