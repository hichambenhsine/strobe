import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CanActivateFn, Router } from '@angular/router';
import { filter, map, take } from 'rxjs';
import { StrobeContextStore } from '../services/strobe-context.store';

export type StrobeCapabilityKey = 'metrics' | 'gateway' | 'resilience' | 'cache';

/**
 * Functional route guard restricting access to views whose backend capability is disabled.
 * Waits for initial metadata resolution to support direct deep-link refreshes (F5).
 */
export function capabilityGuard(capability: StrobeCapabilityKey): CanActivateFn {
  return () => {
    const store = inject(StrobeContextStore);
    const router = inject(Router);

    const isCapabilityActive = (): boolean => {
      switch (capability) {
        case 'metrics':
          return store.metricsEnabled();
        case 'gateway':
          return store.gatewayEnabled();
        case 'resilience':
          return store.resilienceEnabled();
        case 'cache':
          return store.cacheEnabled();
      }
    };

    if (!store.loading()) {
      return isCapabilityActive() ? true : router.createUrlTree(['/telemetry']);
    }

    return toObservable(store.loading).pipe(
      filter((isLoading) => !isLoading),
      take(1),
      map(() => (isCapabilityActive() ? true : router.createUrlTree(['/telemetry'])))
    );
  };
}
