import { TestBed } from '@angular/core/testing';
import { A11yStateService } from './a11y-state.service';
import { DEFAULT_STATE, SIZE_MAX, SIZE_MIN } from './a11y.models';

describe('A11yStateService', () => {
  let service: A11yStateService;

  beforeEach(() => {
    localStorage.removeItem('gold-a11y');
    TestBed.configureTestingModule({});
    service = TestBed.inject(A11yStateService);
  });

  afterEach(() => {
    service.reset();
    localStorage.removeItem('gold-a11y');
  });

  it('starts from the defaults', () => {
    expect(service.value).toEqual(DEFAULT_STATE);
  });

  it('keeps text size inside its limits', () => {
    for (let i = 0; i < 30; i++) { service.step('size', 1); }
    expect(service.value.size).toBe(SIZE_MAX);
    for (let i = 0; i < 30; i++) { service.step('size', -1); }
    expect(service.value.size).toBe(SIZE_MIN);
  });

  it('persists changes and applies the contrast / filter styles', () => {
    service.patch({ contrast: 'high', filter: 'deutan' });
    expect(JSON.parse(localStorage.getItem('gold-a11y') || '{}').contrast).toBe('high');
    const css = document.getElementById('a11y-style')?.textContent || '';
    expect(css).toContain('#ffeb3b');
    expect(css).toContain('url(#a11y-deutan)');
  });

  it('reset restores defaults and clears the styles', () => {
    service.patch({ size: 150, bold: true });
    service.reset();
    expect(service.value).toEqual(DEFAULT_STATE);
    expect(document.documentElement.style.fontSize).toBe('');
  });
});
