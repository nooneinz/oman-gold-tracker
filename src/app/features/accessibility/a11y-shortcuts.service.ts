import { Injectable } from '@angular/core';
import { A11yStateService } from './a11y-state.service';
import { A11ySpeechService } from './a11y-speech.service';
import { A11yReaderService } from './a11y-reader.service';
import { A11yUiService } from './a11y-ui.service';
import { Contrast } from './a11y.models';

const CONTRASTS: Contrast[] = ['none', 'high', 'invert'];

/** Global keyboard shortcuts (the list shown to the user lives in KEYBOARD_SHORTCUTS). */
@Injectable({ providedIn: 'root' })
export class A11yShortcutsService {
  constructor(
    private readonly state: A11yStateService,
    private readonly speech: A11ySpeechService,
    private readonly reader: A11yReaderService,
    private readonly ui: A11yUiService
  ) {
    document.addEventListener('keydown', e => this.onKey(e));
  }

  private onKey(e: KeyboardEvent): void {
    if (e.key === 'Escape') {
      if (this.ui.isOpen) { this.ui.back(); }
      else if (this.speech.active) { this.speech.stop(); }
      return;
    }
    if (!e.altKey || e.ctrlKey || e.metaKey) { return; }

    let handled = true;
    switch (e.code) {
      case 'KeyA': this.ui.isOpen ? this.ui.close() : this.ui.open('a11y'); break;
      case 'KeyR': this.reader.toggle(); break;
      case 'KeyP': this.reader.readPage(); break;
      case 'KeyS': this.speech.stop(); break;
      case 'KeyC': {
        const next = CONTRASTS[(CONTRASTS.indexOf(this.state.value.contrast) + 1) % CONTRASTS.length];
        this.state.patch({ contrast: next });
        break;
      }
      case 'Equal': case 'NumpadAdd': this.state.step('size', 1); break;
      case 'Minus': case 'NumpadSubtract': this.state.step('size', -1); break;
      case 'Digit0': case 'Numpad0': this.state.reset(); this.speech.stop(); break;
      default: handled = false;
    }
    if (handled) { e.preventDefault(); }
  }
}
