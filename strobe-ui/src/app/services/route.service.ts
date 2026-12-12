import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { StrobeRoute } from '../models/route.model';
import { StrobeContextStore } from './strobe-context.store';

/**
 * Service managing dynamic Spring Cloud Gateway route operations.
 */
@Injectable({ providedIn: 'root' })
export class RouteService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(StrobeContextStore);

  public getRoutes(): Observable<StrobeRoute[]> {
    return this.http.get<StrobeRoute[]>(this.store.apiUrl('/strobe/api/routes'));
  }

  public createRoute(route: StrobeRoute): Observable<StrobeRoute> {
    return this.http.post<StrobeRoute>(this.store.apiUrl('/strobe/api/routes'), route);
  }

  public toggleRoute(routeId: string): Observable<StrobeRoute> {
    const encodedId = encodeURIComponent(routeId);
    return this.http.put<StrobeRoute>(this.store.apiUrl(`/strobe/api/routes/${encodedId}/toggle`), {});
  }

  public deleteRoute(routeId: string): Observable<void> {
    const encodedId = encodeURIComponent(routeId);
    return this.http.delete<void>(this.store.apiUrl(`/strobe/api/routes/${encodedId}`));
  }
}
