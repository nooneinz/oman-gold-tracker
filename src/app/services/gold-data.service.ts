import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';

export interface GoldPrice {
  karat: string;
  pricePerGram: number;
}

export interface HistoricalData {
  date: string;
  k18: number;
  k21: number;
  k22: number;
  k24: number;
}

@Injectable({
  providedIn: 'root'
})
export class GoldDataService {
  // Local dev talks to the ASP.NET API; a static deployment (e.g. Vercel) has no API,
  // so requests fail and the built-in reference prices below are shown instead.
  private readonly apiUrl =
    typeof location !== 'undefined' && ['localhost', '127.0.0.1'].includes(location.hostname)
      ? 'http://localhost:5000/api/goldprices'
      : '/api/goldprices';

  private static readonly FALLBACK: { karat: number; pricePerGram: number }[] = [
    { karat: 24, pricePerGram: 53.84 },
    { karat: 22, pricePerGram: 49.31 },
    { karat: 21, pricePerGram: 47.1 },
    { karat: 18, pricePerGram: 40.38 }
  ];

  constructor(private http: HttpClient) {}

  getCurrentPrices(): Observable<GoldPrice[]> {
    return this.http.get<{ karat: number; pricePerGram: number }[]>(this.apiUrl).pipe(
      catchError(() => of(GoldDataService.FALLBACK)),
      map(prices => prices.map(price => ({ ...price, karat: String(price.karat) })))
    );
  }

  getPriceByKarat(karat: string): Observable<GoldPrice> {
    return this.http.get<{ karat: number; pricePerGram: number }>(`${this.apiUrl}/${karat}`).pipe(
      catchError(() => of(GoldDataService.FALLBACK.find(p => String(p.karat) === String(karat)) ?? GoldDataService.FALLBACK[0])),
      map(price => ({ ...price, karat: String(price.karat) }))
    );
  }

  get30DayHistory(): Observable<HistoricalData[]> {
    return this.http.get<HistoricalData[]>(`${this.apiUrl}/history`).pipe(
      catchError(() => of(GoldDataService.fallbackHistory()))
    );
  }

  private static fallbackHistory(): HistoricalData[] {
    const price = (k: number) => GoldDataService.FALLBACK.find(p => p.karat === k)!.pricePerGram;
    const today = new Date();
    return Array.from({ length: 30 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (29 - i));
      const adj = 1 + Math.sin(i / 4.5) * 0.025;
      const r = (n: number) => Math.round(n * adj * 1000) / 1000;
      return {
        date: d.toISOString().slice(0, 10),
        k18: r(price(18)), k21: r(price(21)), k22: r(price(22)), k24: r(price(24))
      };
    });
  }
}
