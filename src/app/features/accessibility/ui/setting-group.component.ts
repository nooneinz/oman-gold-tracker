import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A titled card that holds rows (switches, steppers, choices...). */
@Component({
  selector: 'app-setting-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="grp">
      <h3 *ngIf="title" class="gt">{{ title }}</h3>
      <div class="card"><ng-content></ng-content></div>
      <p *ngIf="footer" class="foot">{{ footer }}</p>
    </section>`,
  styles: [`
    :host { display: block; }
    .gt { margin: 0 .4rem .55rem; font-size: .8rem; font-weight: 600; color: var(--a-mut); letter-spacing: .02em; }
    .card { border: 1px solid var(--a-line); border-radius: 1.1rem; background: var(--a-card); overflow: hidden; }
    .card ::ng-deep > * + * { border-top: 1px solid var(--a-line); }
    .foot { margin: .5rem .5rem 0; font-size: .78rem; line-height: 1.5; color: var(--a-mut); }
  `]
})
export class SettingGroupComponent {
  @Input() title = '';
  @Input() footer = '';
}
