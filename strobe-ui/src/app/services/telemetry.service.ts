import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of, throwError } from 'rxjs';
import { ActuatorHealthResponse, ActuatorInfoResponse } from '../models/telemetry.model';
import { StrobeContextStore } from './strobe-context.store';

/**
 * Service consuming native Spring Boot Actuator /health and /info endpoints via HATEOAS basePath.
 */
@Injectable({ providedIn: 'root' })
export class TelemetryService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(StrobeContextStore);

  /**
   * Fetches Actuator health diagnostics.
   * Unwraps HTTP 503 responses containing a valid health JSON payload (status DOWN/OUT_OF_SERVICE).
   */
  public getHealth(): Observable<ActuatorHealthResponse> {
    const url = this.store.apiUrl(`${this.store.actuatorBasePath()}/health`);

    return this.http.get<ActuatorHealthResponse>(url).pipe(
      catchError((err: unknown) => {
        if (err instanceof HttpErrorResponse && err.status === 503 && this.isValidHealthPayload(err.error)) {
          return of(err.error);
        }
        return throwError(() => err);
      })
    );
  }

  /**
   * Fetches Actuator application info metadata (build, git).
   */
  public getInfo(): Observable<ActuatorInfoResponse> {
    const url = this.store.apiUrl(`${this.store.actuatorBasePath()}/info`);
    return this.http.get<ActuatorInfoResponse>(url);
  }

  private isValidHealthPayload(payload: unknown): payload is ActuatorHealthResponse {
    return (
      payload !== null &&
      typeof payload === 'object' &&
      'status' in payload &&
      typeof (payload as ActuatorHealthResponse).status === 'string'
    );
  }
}
