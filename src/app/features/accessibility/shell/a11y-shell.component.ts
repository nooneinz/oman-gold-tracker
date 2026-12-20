import { ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener } from '@angular/core';
import { A11yReaderService, A11Y_UI_ATTR, ContextMenuInfo } from '../a11y-reader.service';
import { A11ySpeechService } from '../a11y-speech.service';
import { A11yStateService } from '../a11y-state.service';
import { A11yUiService } from '../a11y-ui.service';
import { A11yShortcutsService } from '../a11y-shortcuts.service';

/**
 * Always-present layer of the accessibility feature: the reader bar, status messages,
 * the "Read" button shown for selected text, the right-click menu and the reading guides
 * (ruler / focus mask). The settings page itself is a separate component.
 */
@Component({
  selector: 'app-a11y-shell',
  templateUrl: './a11y-shell.component.html',
  styleUrls: ['./a11y-shell.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class A11yShellComponent {
  readonly uiAttr = A11Y_UI_ATTR;
  readonly state$ = this.state.state$;
  readonly status$ = this.speech.status$;
  readonly toast$ = this.ui.toast$;
  readonly selection$ = this.reader.selection$;
  readonly menu$ = this.reader.contextMenu$;
  readonly minutesLeft$ = this.reader.minutesLeft$;
  readonly settingsOpen$ = this.ui.open$;

  /** Vertical position (px) of the reading guides; follows the pointer / finger. */
  guideY = 220;

  constructor(
    private readonly state: A11yStateService,
    private readonly speech: A11ySpeechService,
    private readonly reader: A11yReaderService,
    private readonly ui: A11yUiService,
    private readonly cdr: ChangeDetectorRef,
    _shortcuts: A11yShortcutsService // instantiated here so the keyboard shortcuts are active
  ) {}

  @HostListener('document:mousemove', ['$event'])
  @HostListener('document:touchmove', ['$event'])
  onMove(e: MouseEvent | TouchEvent): void {
    if (!this.state.value.ruler && !this.state.value.focus) { return; }
    const y = 'touches' in e ? e.touches[0]?.clientY : e.clientY;
    if (y !== undefined) { this.guideY = y; this.cdr.markForCheck(); }
  }

  pauseToggle(): void { this.speech.pauseToggle(); }
  stop(): void { this.speech.stop(); }
  exit(): void { this.reader.setOn(false); }
  readSelection(text: string): void { this.reader.selection$.next(null); this.reader.readText(text); }

  menuRead(m: ContextMenuInfo): void { this.reader.contextMenu$.next(null); this.reader.readText(m.text, m.element); }
  menuReadFrom(m: ContextMenuInfo): void { this.reader.contextMenu$.next(null); this.reader.readFrom(m.element); }
  menuStop(): void { this.reader.contextMenu$.next(null); this.speech.stop(); }

  /** Keep the menu inside the viewport. */
  clampX(x: number): number { return Math.max(8, Math.min(x, window.innerWidth - 200)); }
  clampY(y: number): number { return Math.max(8, Math.min(y, window.innerHeight - 150)); }
}
