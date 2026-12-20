import { Component, ElementRef, HostListener, OnInit } from '@angular/core';
import { GoldDataService } from '../../services/gold-data.service';

interface Spec { karat: string; price: number | null; }

@Component({
  selector: 'app-hero',
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.css']
})
export class HeroComponent implements OnInit {
  /** Live price per karat; null until the API answers (shown as "—"). */
  specs: Record<string, Spec> = {
    '24': { karat: '24', price: null },
    '22': { karat: '22', price: null },
    '21': { karat: '21', price: null },
    '18': { karat: '18', price: null }
  };
  failed = false;

  /** Layers that give the coin its thickness, in px along Z. */
  readonly edge = Array.from({ length: 13 }, (_, i) => -9 + i * 1.5);

  /** Pointer tilt for the coin (degrees), desktop only. */
  tiltX = 0;
  tiltY = 0;

  constructor(private readonly gold: GoldDataService, private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.gold.getCurrentPrices().subscribe({
      next: prices => prices.forEach(p => { if (this.specs[p.karat]) this.specs[p.karat].price = p.pricePerGram; }),
      error: () => (this.failed = true)
    });
  }

  fmt(v: number | null): string {
    return v === null ? '—' : v.toFixed(3);
  }

  @HostListener('pointermove', ['$event'])
  onPointerMove(e: PointerEvent): void {
    if (e.pointerType !== 'mouse') return;
    const hero = this.host.nativeElement.querySelector('#top');
    if (!hero) return;
    const r = hero.getBoundingClientRect();
    if (e.clientY > r.bottom) { this.onPointerLeave(); return; }
    this.tiltY = ((e.clientX - r.left) / r.width - 0.5) * 24;
    this.tiltX = -((e.clientY - r.top) / r.height - 0.5) * 14;
  }

  @HostListener('pointerleave')
  onPointerLeave(): void {
    this.tiltX = 0;
    this.tiltY = 0;
  }
}
