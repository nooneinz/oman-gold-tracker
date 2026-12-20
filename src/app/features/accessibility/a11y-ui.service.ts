import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SettingsView } from './a11y.models';

/** Navigation state of the settings area plus the short status message (toast). */
@Injectable({ providedIn: 'root' })
export class A11yUiService {
  private readonly openSubject = new BehaviorSubject<boolean>(false);
  private readonly stackSubject = new BehaviorSubject<SettingsView[]>(['root']);
  private readonly toastSubject = new BehaviorSubject<string>('');
  private toastTimer?: ReturnType<typeof setTimeout>;

  readonly open$ = this.openSubject.asObservable();
  readonly stack$ = this.stackSubject.asObservable();
  readonly toast$ = this.toastSubject.asObservable();

  get isOpen(): boolean {
    return this.openSubject.value;
  }

  /** Open the settings area, optionally straight on a page (the root is always the way back). */
  open(view: SettingsView = 'root'): void {
    this.stackSubject.next(view === 'root' ? ['root'] : view === 'a11y' ? ['root', 'a11y'] : ['root', 'a11y', view]);
    this.openSubject.next(true);
    document.documentElement.style.overflow = 'hidden'; // the page behind stays still
  }

  close(): void {
    this.openSubject.next(false);
    document.documentElement.style.overflow = '';
  }

  push(view: SettingsView): void {
    this.stackSubject.next([...this.stackSubject.value, view]);
  }

  back(): void {
    const stack = this.stackSubject.value;
    if (stack.length > 1) {
      this.stackSubject.next(stack.slice(0, -1));
    } else {
      this.close();
    }
  }

  /** Show a short message (also announced to screen readers through a live region). */
  say(message: string, ms = 3200): void {
    clearTimeout(this.toastTimer);
    this.toastSubject.next(message);
    this.toastTimer = setTimeout(() => this.toastSubject.next(''), ms);
  }
}
