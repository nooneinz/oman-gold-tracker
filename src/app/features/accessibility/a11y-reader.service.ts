import { Injectable } from '@angular/core';
import { BehaviorSubject, distinctUntilChanged, map } from 'rxjs';
import { A11yStateService } from './a11y-state.service';
import { A11ySpeechService } from './a11y-speech.service';
import { A11yUiService } from './a11y-ui.service';
import { I18nService } from '../../core/i18n.service';

export interface SelectionInfo { text: string; x: number; y: number; }
export interface ContextMenuInfo { x: number; y: number; element: HTMLElement; text: string; }

/** Marks the accessibility UI itself so reader mode never reads or intercepts it. */
export const A11Y_UI_ATTR = 'data-a11y-ui';
const READING_CLASS = 'a11y-reading';
const INTERACTIVE = 'a,button,[role="button"],summary,select,input,textarea,label[for]';
const ARMED_MS = 6000;

/**
 * Reader mode: while it is on, a tap (or Enter on a focused control) reads exactly that
 * element aloud; selecting text offers a "Read" button; right-click offers "Read this /
 * Read from here". Nothing is read unless the user asks. Buttons and links follow the
 * screen-reader convention: the first tap reads, a second tap on the same one activates.
 */
@Injectable({ providedIn: 'root' })
export class A11yReaderService {
  readonly selection$ = new BehaviorSubject<SelectionInfo | null>(null);
  readonly contextMenu$ = new BehaviorSubject<ContextMenuInfo | null>(null);
  /** Minutes left on the stop timer, or null when no timer is running. */
  readonly minutesLeft$ = new BehaviorSubject<number | null>(null);

  private listening = false;
  private armed: Element | null = null;
  private armedUntil = 0;
  private reading: HTMLElement | null = null;
  private selectionTimer?: ReturnType<typeof setTimeout>;
  private sleepTimer?: ReturnType<typeof setTimeout>;
  private tick?: ReturnType<typeof setInterval>;
  private deadline = 0;

  private readonly onClick = (e: MouseEvent) => this.handleClick(e);
  private readonly onFocus = (e: FocusEvent) => this.handleFocus(e);
  private readonly onContext = (e: MouseEvent) => this.handleContext(e);
  private readonly onSelect = () => this.handleSelection();
  private readonly onHide = () => this.speech.stop();
  private readonly onDismiss = () => this.contextMenu$.next(null);

  constructor(
    private readonly state: A11yStateService,
    private readonly speech: A11ySpeechService,
    private readonly ui: A11yUiService,
    private readonly i18n: I18nService
  ) {
    this.state.state$.pipe(map(s => s.reader), distinctUntilChanged()).subscribe(on => this.toggleListeners(on));
    this.state.state$.pipe(map(s => `${s.reader}:${s.sleepMin}`), distinctUntilChanged()).subscribe(() => this.restartTimer());
    // The highlight follows the speech: it disappears as soon as reading stops.
    this.speech.status$.subscribe(status => { if (status === 'idle') { this.clearHighlight(); } });
  }

  get on(): boolean {
    return this.state.value.reader;
  }

  setOn(on: boolean, announce = true): void {
    if (on === this.on) { return; }
    this.state.patch({ reader: on });
    if (!on) { this.speech.stop(); }
    if (announce) { this.ui.say(this.i18n.translate(on ? 'a.on.toast' : 'a.off.toast')); }
  }

  toggle(): void {
    this.setOn(!this.on);
  }

  /** Read the whole page, only because the user explicitly asked for it. */
  readPage(): void {
    if (this.speech.active) { this.speech.stop(); return; }
    const main = document.querySelector('main') as HTMLElement | null;
    this.speech.speak((main || document.body).innerText || '');
  }

  readText(text: string, element?: HTMLElement): void {
    this.clearHighlight();
    if (element) {
      element.classList.add(READING_CLASS);
      this.reading = element;
    }
    this.speech.speak(text);
  }

  /** Read from an element to the end of the main content. */
  readFrom(element: HTMLElement): void {
    const main = (document.querySelector('main') || document.body) as HTMLElement;
    const range = document.createRange();
    range.setStartBefore(element);
    range.setEndAfter(main.lastChild || main);
    this.readText(range.toString());
  }

  // ---- listeners ---------------------------------------------------------------

  private toggleListeners(on: boolean): void {
    if (on === this.listening) { return; }
    this.listening = on;
    const method = on ? 'addEventListener' : 'removeEventListener';
    document[method]('click', this.onClick as EventListener, true);
    document[method]('focusin', this.onFocus as EventListener, true);
    document[method]('contextmenu', this.onContext as EventListener, true);
    document[method]('selectionchange', this.onSelect);
    document[method]('visibilitychange', this.onHide);
    window[method]('pagehide', this.onHide);
    window[method]('hashchange', this.onHide);
    document[method]('pointerdown', this.onDismiss, true);
    if (!on) {
      this.selection$.next(null);
      this.contextMenu$.next(null);
      this.armed = null;
    }
  }

  private isUi(target: EventTarget | null): boolean {
    return !(target instanceof Element) || !!target.closest(`[${A11Y_UI_ATTR}]`);
  }

  private handleClick(e: MouseEvent): void {
    const target = e.target as Element;
    if (this.isUi(target)) { return; }
    if (String(window.getSelection() || '').trim()) { return; } // a selection is read through its own button

    const control = target.closest(INTERACTIVE) as HTMLElement | null;
    if (control) {
      // Second tap on the same control within a few seconds: let it activate normally.
      if (this.armed === control && Date.now() < this.armedUntil) {
        this.armed = null;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      this.armed = control;
      this.armedUntil = Date.now() + ARMED_MS;
      this.readText(this.describe(control), control);
      this.ui.say(this.i18n.translate('a.bar.again'), 2200);
      return;
    }
    const block = this.blockOf(target);
    const text = (block?.innerText || '').trim();
    if (block && text) { this.readText(text, block); }
  }

  private handleFocus(e: FocusEvent): void {
    const el = e.target as HTMLElement;
    if (this.isUi(el) || !el.matches?.(':focus-visible')) { return; } // keyboard focus only
    this.readText(this.describe(el), el);
  }

  private handleContext(e: MouseEvent): void {
    const target = e.target as Element;
    if (this.isUi(target)) { return; }
    const element = this.blockOf(target);
    if (!element) { return; }
    e.preventDefault();
    const selected = String(window.getSelection() || '').trim();
    this.contextMenu$.next({ x: e.clientX, y: e.clientY, element, text: selected || (element.innerText || '').trim() });
  }

  private handleSelection(): void {
    clearTimeout(this.selectionTimer);
    this.selectionTimer = setTimeout(() => {
      const sel = window.getSelection();
      const text = String(sel || '').trim();
      if (!sel || !sel.rangeCount || text.length < 2 || this.isUi(sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement || null)) {
        this.selection$.next(null);
        return;
      }
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      this.selection$.next({ text, x: rect.left + rect.width / 2, y: rect.bottom + 10 });
    }, 250);
  }

  // ---- helpers -----------------------------------------------------------------

  /**
   * The element to read for a tap: the nearest block-level ancestor that has text
   * (so tapping one word of a heading or paragraph reads the whole heading or paragraph).
   */
  private blockOf(target: Element): HTMLElement | null {
    let el = target as HTMLElement;
    const text = (n: HTMLElement) => (n.innerText || '').trim();
    const inline = (n: HTMLElement) => /^(inline|contents)/.test(getComputedStyle(n).display);
    // a short fragment (one word of a split heading) belongs to its small parent
    const fragment = (n: HTMLElement) => text(n).length < 12 && !!n.parentElement && text(n.parentElement).length <= 60;
    while (el.parentElement && el.parentElement !== document.body && (inline(el) || !text(el) || fragment(el))) {
      el = el.parentElement;
    }
    if (text(el).length > 600) { // never read a huge area by accident
      return text(target as HTMLElement) ? (target as HTMLElement) : null;
    }
    return text(el) ? el : null;
  }

  /** What a control is called aloud: "Button: Calculate now". */
  private describe(el: HTMLElement): string {
    const input = el as HTMLInputElement;
    const name = el.getAttribute('aria-label') || (el.innerText || '').trim() || el.getAttribute('title')
      || input.placeholder || input.value || el.getAttribute('alt') || '';
    const role = el.matches('a') ? 'a.role.link' : el.matches('input,select,textarea') ? 'a.role.field' : 'a.role.button';
    return `${this.i18n.translate(role)}: ${name}`.trim();
  }

  private clearHighlight(): void {
    this.reading?.classList.remove(READING_CLASS);
    this.reading = null;
  }

  // ---- stop timer --------------------------------------------------------------

  private restartTimer(): void {
    clearTimeout(this.sleepTimer);
    clearInterval(this.tick);
    this.minutesLeft$.next(null);
    const { reader, sleepMin } = this.state.value;
    if (!reader || !sleepMin) { return; }
    this.deadline = Date.now() + sleepMin * 60000;
    const update = () => this.minutesLeft$.next(Math.max(1, Math.ceil((this.deadline - Date.now()) / 60000)));
    update();
    this.tick = setInterval(update, 15000);
    this.sleepTimer = setTimeout(() => {
      this.speech.stop();
      this.state.patch({ reader: false });
      this.ui.say(this.i18n.translate('a.sleep.done'), 6000);
    }, sleepMin * 60000);
  }
}
