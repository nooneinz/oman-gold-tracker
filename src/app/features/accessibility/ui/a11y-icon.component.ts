import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

interface IconDef { paths: string[]; fill?: boolean; }

/** Small icon set for the settings area (24x24, drawn with the current text colour). */
const ICONS: Record<string, IconDef> = {
  person: { fill: true, paths: ['M12 2a2.2 2.2 0 110 4.4A2.2 2.2 0 0112 2zM4 8.2c0-.7.6-1.2 1.2-1.1l6.8.9 6.8-.9c.7-.1 1.2.4 1.2 1.1s-.5 1.1-1.1 1.2l-4.4.6v3.2l1.9 6.2c.2.7-.2 1.3-.9 1.5-.6.2-1.3-.1-1.5-.8L12 15.7l-2 6.4c-.2.7-.9 1-1.5.8-.7-.2-1.1-.8-.9-1.5l1.9-6.2V9.9l-4.4-.6C4.5 9.3 4 8.9 4 8.2z'] },
  globe: { paths: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M3 12h18', 'M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z'] },
  textsize: { paths: ['M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z', 'm16 16 5 5', 'M11 8v6M8 11h6'] },
  letter: { paths: ['M4 5v14M20 5v14M8 12h8M8 12l2.2-2.2M8 12l2.2 2.2M16 12l-2.2-2.2M16 12l-2.2 2.2'] },
  line: { paths: ['M4 4h16M4 20h16M12 8v8M12 8l-2.2 2.2M12 8l2.2 2.2M12 16l-2.2-2.2M12 16l2.2-2.2'] },
  bold: { paths: ['M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z'] },
  dyslexia: { paths: ['M3 19 8 6l5 13M5 14.5h6', 'M15.5 19v-5a2.5 2.5 0 1 1 5 0v5M15.5 16.5h5'] },
  link: { paths: ['M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1'] },
  ruler: { paths: ['M5 8h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z', 'M7 8v3M11 8v4M15 8v3'] },
  palette: { paths: ['M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z', 'M7.5 11h.01M10 7.5h.01M14.5 7.5h.01'] },
  contrast: { paths: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 3v18'] },
  speaker: { paths: ['M4 9.5v5h3.5l4.5 4v-13l-4.5 4z', 'M15.5 9a4 4 0 0 1 0 6', 'M18 6.5a8 8 0 0 1 0 11'] },
  bolt: { paths: ['M13 2 4.5 13.5H11L10 22l8.5-11.5H12z'] },
  focus: { paths: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M12 11.5v1'] },
  keyboard: { paths: ['M4 7h16a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z', 'M7 11h.01M11 11h.01M15 11h.01M7 14h10'] },
  timer: { paths: ['M12 7v5l3 2', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'] },
  reset: { paths: ['M4 12a8 8 0 1 0 2.5-5.8', 'M4 4v4h4'] },
  chevron: { paths: ['m9 6 6 6-6 6'] },
  back: { paths: ['m15 6-6 6 6 6'] },
  close: { paths: ['M6 6l12 12M18 6 6 18'] },
  check: { paths: ['m5 12.5 4.5 4.5L19 7.5'] },
  play: { paths: ['M7 4.5v15l12-7.5z'] },
  pause: { paths: ['M8 5v14M16 5v14'] },
  stop: { paths: ['M6 6h12v12H6z'] },
  info: { paths: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'] }
};

@Component({
  selector: 'app-a11y-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" [attr.fill]="def.fill ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" [class.flip]="flip">
    <path *ngFor="let d of def.paths" [attr.d]="d" /></svg>`,
  styles: [`
    :host { display: inline-block; width: 1.25rem; height: 1.25rem; line-height: 0; }
    svg { width: 100%; height: 100%; }
    :host-context([dir="rtl"]) svg.flip { transform: scaleX(-1); }
  `]
})
export class A11yIconComponent {
  @Input() name = 'person';
  /** Mirror the icon in right-to-left layouts (arrows and chevrons). */
  @Input() flip = false;

  get def(): IconDef {
    return ICONS[this.name] || ICONS['person'];
  }
}
