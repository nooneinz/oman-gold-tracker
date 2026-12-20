import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, shareReplay } from 'rxjs';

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
  // Local dev talks to the .NET API directly; any deployed host uses a same-origin /api route.
  private readonly apiUrl =
    typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? 'http://localhost:5000/api/goldprices'
      : '/api/goldprices';

  // Shared so every component reuses one request instead of each firing its own.
  private prices$?: Observable<GoldPrice[]>;
  private history$?: Observable<HistoricalData[]>;

  constructor(private http: HttpClient) {}

  getCurrentPrices(): Observable<GoldPrice[]> {
    this.prices$ ??= this.http.get<{ karat: number; pricePerGram: number }[]>(this.apiUrl).pipe(
      map(prices => prices.map(price => ({ ...price, karat: String(price.karat) }))),
      shareReplay({ bufferSize: 1, refCount: false })
    );
    return this.prices$;
  }

  getPriceByKarat(karat: string): Observable<GoldPrice> {
    return this.http.get<{ karat: number; pricePerGram: number }>(`${this.apiUrl}/${karat}`).pipe(
      map(price => ({ ...price, karat: String(price.karat) }))
    );
  }

  get30DayHistory(): Observable<HistoricalData[]> {
    this.history$ ??= this.http.get<HistoricalData[]>(`${this.apiUrl}/history`).pipe(
      shareReplay({ bufferSize: 1, refCount: false })
    );
    return this.history$;
  }
}