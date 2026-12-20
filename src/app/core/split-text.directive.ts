import { AfterViewInit, Directive, ElementRef, Input, OnDestroy } from '@angular/core';
import { prefersCalm } from './motion';

/**
 * Splits the element's text into words (Arabic) or letters (Latin) and reveals them
 * one by one when the element scrolls into view.
 * Arabic is split by WORD only: splitting Arabic letters would break their joining.
 * The original text stays available to screen readers through aria-label.
 *
 *   <h1 appSplitText>...</h1>   <p appSplitText="char">Gold Value</p>
 */
@Directive({ selector: '[appSplitText]' })
export class SplitTextDirective implements AfterViewInit, OnDestroy {
  /** 'word' (default) or 'char' (use only for Latin text). */
  @Input('appSplitText') mode: '' | 'word' | 'char' = 'word';
  @Input() stagger = 70;

  private observer?: IntersectionObserver;

  constructor(private readonly host: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    const el = this.host.nativeElement;
    if (prefersCalm()) {
      return;
    }
    const label = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (label) {
      el.setAttribute('aria-label', label);
    }
    let index = 0;
    const byChar = this.mode === 'char';

    const walk = (node: Node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          const parts = (child.textContent ?? '').split(byChar ? /(?:)/u : /(\s+)/);
          parts.forEach((part) => {
            if (part === '') {
              return;
            }
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
              return;
            }
            const span = document.createElement('span');
            span.className = byChar ? 'st-c' : 'st-w';
            span.setAttribute('aria-hidden', 'true');
            span.style.setProperty('--i', String(index++));
            span.style.setProperty('--gap', this.stagger + 'ms');
            span.textContent = part;
            frag.appendChild(span);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === Node.ELEMENT_NODE && (child as Element).tagName !== 'BR') {
          walk(child);
        }
      });
    };
    walk(el);
    el.classList.add('st-ready');

    this.observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        el.classList.add('st-in');
        this.observer?.disconnect();
      }
    }, { threshold: 0.2 });
    this.observer.observe(el);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
