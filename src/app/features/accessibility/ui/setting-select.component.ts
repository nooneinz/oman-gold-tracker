import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ROW_STYLES } from './row.styles';

export interface SelectOption { value: string; label: string; }

/** A row with a drop-down (voice pickers). */
@Component({
  selector: 'app-setting-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="row">
      <span class="txt"><span class="t">{{ title }}</span></span>
      <select [attr.aria-label]="title" [disabled]="!options.length" (change)="valueChange.emit($any($event.target).value)">
        <option value="" [selected]="!value">{{ autoLabel }}</option>
        <option *ngFor="let o of options" [value]="o.value" [selected]="o.value === value">{{ o.label }}</option>
      </select>
    </label>`,
  styles: [ROW_STYLES, `
    select { flex: 0 1 55%; min-width: 0; min-height: 2.5rem; border-radius: .7rem; border: 1px solid var(--a-line); background: var(--a-bg);
      color: var(--a-ink); padding: 0 .6rem; font: inherit; font-size: .85rem; cursor: pointer; }
    select:focus-visible { outline: 2px solid var(--a-gold); outline-offset: 2px; }
  `]
})
export class SettingSelectComponent {
  @Input() title = '';
  @Input() autoLabel = '';
  @Input() options: SelectOption[] = [];
  @Input() value = '';
  @Output() valueChange = new EventEmitter<string>();
}
