import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ROW_STYLES } from './row.styles';

/** An on/off row (role="switch"). */
@Component({
  selector: 'app-setting-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="row" role="switch" [attr.aria-checked]="checked" (click)="checkedChange.emit(!checked)">
      <span *ngIf="icon" class="ic" aria-hidden="true"><app-a11y-icon [name]="icon"></app-a11y-icon></span>
      <span class="txt"><span class="t">{{ title }}</span><span *ngIf="description" class="d">{{ description }}</span></span>
      <span class="track" aria-hidden="true"><span class="knob"></span></span>
    </button>`,
  styles: [ROW_STYLES, `
    .track { direction: ltr; flex: none; width: 3rem; height: 1.75rem; border-radius: 999px; padding: .15rem; background: var(--a-line);
      border: 1px solid rgba(128, 128, 128, .35); transition: background var(--dur-small) ease; display: flex; align-items: center; }
    .knob { width: 1.3rem; height: 1.3rem; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgba(0, 0, 0, .4);
      transition: transform var(--dur-small) var(--ease-in-out); }
    [aria-checked="true"] .track { background: #D6B266; border-color: #D6B266; }
    [aria-checked="true"] .knob { transform: translateX(1.2rem); }
    @media (prefers-reduced-motion: reduce) { .track, .knob { transition: none; } }
  `]
})
export class SettingSwitchComponent {
  @Input() icon = '';
  @Input() title = '';
  @Input() description = '';
  @Input() checked = false;
  @Output() checkedChange = new EventEmitter<boolean>();
}
