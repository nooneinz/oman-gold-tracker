/** Shared types, defaults and static tables for the accessibility feature. */

export type Contrast = 'none' | 'high' | 'invert';
export type ColorFilter = 'none' | 'protan' | 'deutan' | 'tritan' | 'mono';

export interface A11yState {
  /** Text size in percent (SIZE_MIN..SIZE_MAX). */
  size: number;
  /** Extra letter spacing level (0..LEVEL_MAX). */
  letter: number;
  /** Extra line spacing level (0..LEVEL_MAX). */
  line: number;
  bold: boolean;
  dyslexia: boolean;
  links: boolean;
  ruler: boolean;
  contrast: Contrast;
  filter: ColorFilter;
  /** Seizure-safe: no motion, no flashing, softer colours. */
  calm: boolean;
  /** Focus mode: dims everything around the reading line. */
  focus: boolean;
  /** Reader mode: tapping text reads it aloud. Never reads on its own. */
  reader: boolean;
  /** Speech rate (0.5..1.5). */
  rate: number;
  voiceAr: string;
  voiceEn: string;
  /** Reader auto-stop timer in minutes (0 = off). */
  sleepMin: number;
}

export const SIZE_MIN = 100;
export const SIZE_MAX = 200;
export const SIZE_STEP = 10;
export const LEVEL_MAX = 3;
export const SLEEP_OPTIONS = [0, 5, 15, 30, 60] as const;

export const DEFAULT_STATE: A11yState = {
  size: 100, letter: 0, line: 0,
  bold: false, dyslexia: false, links: false, ruler: false,
  contrast: 'none', filter: 'none', calm: false, focus: false,
  reader: false, rate: 0.9, voiceAr: '', voiceEn: '', sleepMin: 0
};

/** Colour-blindness simulation/correction matrices (SVG feColorMatrix values). */
export const COLOR_MATRICES: Record<Exclude<ColorFilter, 'none'>, string> = {
  protan: '0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0',
  deutan: '0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0',
  tritan: '0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0',
  mono: '0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0'
};

/** Pages of the settings area (Apple-style: a root list, then one page per topic). */
export type SettingsView = 'root' | 'a11y' | 'language' | 'text' | 'colors' | 'voice' | 'motion' | 'shortcuts' | 'about' | 'appearance';

export const VIEW_TITLES: Record<SettingsView, string> = {
  root: 'a.settings', a11y: 'a.root.a11y', language: 'a.root.lang', text: 'a.text',
  colors: 'a.colors', voice: 'a.voice', motion: 'a.motion', shortcuts: 'a.shortcuts', about: 'a.about', appearance: 'a.appearance'
};

export interface ShortcutRow { keys: string; labelKey: string; }

/** Keyboard shortcuts (shown on the Shortcuts page and handled by A11yShortcutsService). */
export const KEYBOARD_SHORTCUTS: ShortcutRow[] = [
  { keys: 'Alt + A', labelKey: 'a.sc.a' },
  { keys: 'Alt + R', labelKey: 'a.sc.r' },
  { keys: 'Alt + P', labelKey: 'a.sc.p' },
  { keys: 'Alt + S', labelKey: 'a.sc.s' },
  { keys: 'Alt + C', labelKey: 'a.sc.c' },
  { keys: 'Alt + “+” / “−”', labelKey: 'a.sc.z' },
  { keys: 'Alt + 0', labelKey: 'a.sc.0' },
  { keys: 'Esc', labelKey: 'a.sc.esc' }
];

/** Touch / mouse shortcuts: [translation key of the gesture, translation key of what it does]. */
export const POINTER_SHORTCUTS: Array<[string, string]> = [
  ['a.sc.k.hold', 'a.sc.hold'],
  ['a.sc.k.sel', 'a.sc.sel'],
  ['a.sc.k.ctx', 'a.sc.ctx'],
  ['a.sc.k.tap', 'a.sc.tap']
];
