import { TestBed } from '@angular/core/testing';
import { AccessibilityModule } from '../accessibility.module';
import { A11yShellComponent } from '../shell/a11y-shell.component';
import { A11yUiService } from '../a11y-ui.service';
import { A11yStateService } from '../a11y-state.service';

describe('Accessibility shell + settings page', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [AccessibilityModule] }));
  afterEach(() => { TestBed.inject(A11yUiService).close(); TestBed.inject(A11yStateService).reset(); });

  it('shows nothing until settings are opened', () => {
    const f = TestBed.createComponent(A11yShellComponent);
    f.detectChanges();
    expect(f.nativeElement.querySelector('.page')).toBeNull();
  });

  it('opens the settings and navigates to the voice page', () => {
    const ui = TestBed.inject(A11yUiService);
    const f = TestBed.createComponent(A11yShellComponent);
    ui.open('voice');
    f.detectChanges();
    expect(f.nativeElement.querySelector('.page')).not.toBeNull();
    expect(f.nativeElement.querySelector('button[role="switch"]')).not.toBeNull();
  });

  it('shows the reader bar only while reader mode is on', () => {
    const f = TestBed.createComponent(A11yShellComponent);
    const state = TestBed.inject(A11yStateService);
    f.detectChanges();
    expect(f.nativeElement.querySelector('.bar')).toBeNull();
    state.patch({ reader: true });
    f.detectChanges();
    expect(f.nativeElement.querySelector('.bar')).not.toBeNull();
  });
});
