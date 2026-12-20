import { TestBed } from '@angular/core/testing';
import { A11yUiService } from './a11y-ui.service';

describe('A11yUiService', () => {
  let ui: A11yUiService;
  const stack = () => { let s: string[] = []; ui.stack$.subscribe(v => s = v).unsubscribe(); return s; };

  beforeEach(() => { TestBed.configureTestingModule({}); ui = TestBed.inject(A11yUiService); });
  afterEach(() => ui.close());

  it('opens on the requested page with the parents as the way back', () => {
    ui.open('text');
    expect(ui.isOpen).toBeTrue();
    expect(stack()).toEqual(['root', 'a11y', 'text']);
  });

  it('back walks up the stack and finally closes', () => {
    ui.open('a11y');
    ui.back();
    expect(stack()).toEqual(['root']);
    ui.back();
    expect(ui.isOpen).toBeFalse();
  });

  it('freezes the page behind while open', () => {
    ui.open();
    expect(document.documentElement.style.overflow).toBe('hidden');
    ui.close();
    expect(document.documentElement.style.overflow).toBe('');
  });
});
