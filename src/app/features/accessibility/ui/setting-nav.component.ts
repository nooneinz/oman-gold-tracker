import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ROW_STYLES } from './row.styles';

/** A row that opens another settings page. */
@Component({
  selector: 'app-setting-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="row" (click)="activated.emit()">
      <span class="ic" aria-hidden="true"><app-a11y-icon [name]="icon"></app-a11y-icon></span>
      <span class="txt"><span class="t">{{ title }}</span><span *ngIf="subtitle" class="d">{{ subtitle }}</span></span>
      <span *ngIf="value" class="v">{{ value }}</span>
      <app-a11y-icon class="chev" name="chevron" [flip]="true"></app-a11y-icon>
    </button>`,
  styles: [ROW_STYLES, `.chev { color: var(--a-mut); width: 1rem; height: 1rem; }`]
})
export class SettingNavComponent {
  @Input() icon = 'person';
  @Input() title = '';
  @Input() subtitle = '';
  @Input() value = '';
  @Output() activated = new EventEmitter<void>();
}
