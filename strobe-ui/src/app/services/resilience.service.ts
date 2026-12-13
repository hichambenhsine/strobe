import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ManualTransitionState, StrobeCircuitBreaker } from '../models/resilience.model';
import { StrobeContextStore } from './strobe-context.store';

/**
 * Service managing Resilience4j circuit breaker inspection and runtime lifecycle transitions.
 */
@Injectable({ providedIn: 'root' })
export class ResilienceService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(StrobeContextStore);

  public getCircuitBreakers(): Observable<StrobeCircuitBreaker[]> {
    return this.http.get<StrobeCircuitBreaker[]>(
      this.store.apiUrl('/strobe/api/resilience/circuit-breakers')
    );
  }

  public resetCircuitBreaker(name: string): Observable<StrobeCircuitBreaker> {
    const encoded = encodeURIComponent(name);
    return this.http.post<StrobeCircuitBreaker>(
      this.store.apiUrl(`/strobe/api/resilience/circuit-breakers/${encoded}/reset`),
      {}
    );
  }

  public transitionState(name: string, targetState: ManualTransitionState): Observable<StrobeCircuitBreaker> {
    const encoded = encodeURIComponent(name);
    const params = new HttpParams().set('state', targetState);
    return this.http.post<StrobeCircuitBreaker>(
      this.store.apiUrl(`/strobe/api/resilience/circuit-breakers/${encoded}/transition`),
      {},
      { params }
    );
  }
}
