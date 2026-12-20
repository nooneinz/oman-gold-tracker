import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ROW_STYLES } from './row.styles';

/** A row with minus / plus buttons and a value (text size, spacing levels). */
@Component({
  selector: 'app-setting-stepper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row">
      <span class="ic" aria-hidden="true"><app-a11y-icon [name]="icon"></app-a11y-icon></span>
      <span class="txt"><span class="t">{{ title }}</span><span *ngIf="description" class="d">{{ description }}</span></span>
      <span class="ctl">
        <button type="button" class="sb" (click)="dec.emit()" [disabled]="!canDec" [attr.aria-label]="title + ' −'">−</button>
        <output class="val" aria-live="polite">{{ value }}</output>
        <button type="button" class="sb" (click)="inc.emit()" [disabled]="!canInc" [attr.aria-label]="title + ' +'">+</button>
      </span>
    </div>`,
  styles: [ROW_STYLES, `
    .ctl { flex: none; display: flex; align-items: center; gap: .5rem; }
    .sb { width: 2.75rem; height: 2.75rem; border-radius: 50%; border: 1px solid var(--a-line); background: var(--a-bg); color: var(--a-ink);
      font-size: 1.15rem; font-weight: 700; line-height: 1; cursor: pointer; display: grid; place-items: center; transition: border-color .2s, opacity .2s; }
    .sb:hover:not(:disabled) { border-color: var(--a-gold); }
    .sb:disabled { opacity: .35; cursor: default; }
    .sb:focus-visible { outline: 2px solid var(--a-gold); outline-offset: 2px; }
    .val { min-width: 3.1rem; text-align: center; font-size: .92rem; font-weight: 700; font-variant-numeric: tabular-nums; }
  `]
})
export class SettingStepperComponent {
  @Input() icon = 'textsize';
  @Input() title = '';
  @Input() description = '';
  @Input() value = '';
  @Input() canDec = true;
  @Input() canInc = true;
  @Output() dec = new EventEmitter<void>();
  @Output() inc = new EventEmitter<void>();
}
