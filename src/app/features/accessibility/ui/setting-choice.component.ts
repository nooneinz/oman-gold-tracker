import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ROW_STYLES } from './row.styles';

export interface ChoiceOption<T = string> {
  value: T;
  label: string;
  description?: string;
  /** Optional CSS background for a small colour preview (colour filters). */
  swatch?: string;
}

/** A single-choice list: one row per option, the chosen one shows a check mark. */
@Component({
  selector: 'app-setting-choice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="radiogroup" [attr.aria-label]="label">
      <button *ngFor="let o of options" type="button" class="row" role="radio" [attr.aria-checked]="o.value === value"
        (click)="valueChange.emit(o.value)">
        <span *ngIf="o.swatch" class="sw" [style.background]="o.swatch" aria-hidden="true"></span>
        <span class="txt"><span class="t">{{ o.label }}</span><span *ngIf="o.description" class="d">{{ o.description }}</span></span>
        <app-a11y-icon *ngIf="o.value === value" class="ok" name="check"></app-a11y-icon>
      </button>
    </div>`,
  styles: [ROW_STYLES, `
    div[role="radiogroup"] > * + * { border-top: 1px solid var(--a-line); }
    .sw { flex: none; width: 1.7rem; height: 1.7rem; border-radius: 50%; border: 1px solid rgba(128, 128, 128, .45); }
    .ok { color: var(--a-gold); width: 1.3rem; height: 1.3rem; }
  `]
})
export class SettingChoiceComponent<T = string> {
  @Input() label = '';
  @Input() options: Array<ChoiceOption<T>> = [];
  @Input() value: T | null = null;
  @Output() valueChange = new EventEmitter<T>();
}
