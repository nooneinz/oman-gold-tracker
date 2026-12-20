import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ROW_STYLES } from './row.styles';

/** A labelled range slider row (speech speed). */
@Component({
  selector: 'app-setting-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row col">
      <span class="t">{{ title }}</span>
      <span class="sl">
        <span class="d">{{ minLabel }}</span>
        <input type="range" [attr.aria-label]="title" [min]="min" [max]="max" [step]="step" [value]="value"
          (input)="valueChange.emit(+$any($event.target).value)" />
        <span class="d">{{ maxLabel }}</span>
      </span>
    </div>`,
  styles: [ROW_STYLES, `
    .col { flex-direction: column; align-items: stretch; gap: .5rem; }
    .sl { display: flex; align-items: center; gap: .75rem; }
    input[type="range"] { flex: 1; min-width: 0; width: 100%; accent-color: #D6B266; height: 1.75rem; cursor: pointer; }
  `]
})
export class SettingSliderComponent {
  @Input() title = '';
  @Input() min = 0;
  @Input() max = 1;
  @Input() step = 0.1;
  @Input() value = 0;
  @Input() minLabel = '';
  @Input() maxLabel = '';
  @Output() valueChange = new EventEmitter<number>();
}
