import { Directive, ElementRef, Input, OnChanges, OnDestroy } from '@angular/core';
import { prefersCalm } from './motion';

/**
 * Animates a number rolling up to its value (first time when it scrolls into view,
 * afterwards whenever the value changes). Falls back to the plain value when the
 * user prefers reduced motion.
 *
 *   <span [appCountUp]="price" [decimals]="3"></span>
 */
@Directive({ selector: '[appCountUp]' })
export class CountUpDirective implements OnChanges, OnDestroy {
  @Input('appCountUp') value: number | null | undefined;
  @Input() decimals = 3;
  @Input() duration = 1100;
  @Input() signed = false;

  private current = 0;
  private started = false;
  private raf = 0;
  private timer?: ReturnType<typeof setTimeout>;
  private observer?: IntersectionObserver;
  private onScroll?: () => void;
  private poll?: ReturnType<typeof setInterval>;

  constructor(private readonly el: ElementRef<HTMLElement>) {}

  ngOnChanges(): void {
    if (this.value == null || Number.isNaN(this.value)) {
      return;
    }
    if (prefersCalm()) {
      this.render(this.value);
      this.current = this.value;
      this.started = true;
      return;
    }
    if (!this.started) {
      this.render(0);
      this.waitUntilVisible();
    } else {
      this.animate(this.value);
    }
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.timer);
    this.stopWaiting();
  }

  private waitUntilVisible(): void {
    this.stopWaiting();
    const start = () => {
      if (this.started) {
        return;
      }
      this.stopWaiting();
      this.started = true;
      this.animate(this.value ?? 0);
    };
    this.observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        start();
      }
    }, { threshold: 0.3 });
    this.observer.observe(this.el.nativeElement);
    // Backup trigger: some browsers/background panes delay IntersectionObserver callbacks.
    this.onScroll = () => {
      const r = this.el.nativeElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) {
        start();
      }
    };
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.poll = setInterval(() => this.onScroll?.(), 300);
  }

  private stopWaiting(): void {
    this.observer?.disconnect();
    clearInterval(this.poll);
    if (this.onScroll) {
      window.removeEventListener('scroll', this.onScroll);
      this.onScroll = undefined;
    }
  }

  private animate(to: number): void {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.timer);
    const from = this.current;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / this.duration);
      const eased = 1 - Math.pow(1 - p, 4); // easeOutQuart
      this.current = from + (to - from) * eased;
      this.render(this.current);
      if (p < 1) {
        this.raf = requestAnimationFrame(step);
      } else {
        this.current = to;
        this.render(to);
      }
    };
    this.raf = requestAnimationFrame(step);
    // Safety net: background tabs pause rAF, so always land on the exact value.
    this.timer = setTimeout(() => {
      cancelAnimationFrame(this.raf);
      this.current = to;
      this.render(to);
    }, this.duration + 150);
  }

  private render(v: number): void {
    const text = v.toLocaleString('en-US', {
      minimumFractionDigits: this.decimals,
      maximumFractionDigits: this.decimals,
    });
    this.el.nativeElement.textContent = (this.signed && v > 0 ? '+' : '') + text;
  }
}
