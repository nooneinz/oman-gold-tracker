import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => { localStorage.removeItem('gold-theme'); TestBed.configureTestingModule({}); });
  afterEach(() => localStorage.removeItem('gold-theme'));

  it('defaults to dark', () => {
    expect(TestBed.inject(ThemeService).current).toBe('dark');
  });

  it('applies and stores a fixed choice', () => {
    const t = TestBed.inject(ThemeService);
    t.set('light');
    expect(document.documentElement.classList.contains('dark')).toBeFalse();
    expect(localStorage.getItem('gold-theme')).toBe('light');
    t.set('dark');
    expect(document.documentElement.classList.contains('dark')).toBeTrue();
  });

  it('auto resolves to a concrete mode', () => {
    const t = TestBed.inject(ThemeService);
    t.set('auto');
    expect(t.preference).toBe('auto');
    expect(['light', 'dark']).toContain(t.current);
  });
});
