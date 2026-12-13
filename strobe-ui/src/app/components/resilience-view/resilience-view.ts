import { ChangeDetectionStrategy, Component, effect, inject, signal, untracked } from '@angular/core';
import { extractErrorMessage } from '../../models/problem-detail.model';
import {
  CircuitBreakerMetrics,
  ManualTransitionState,
  StrobeCircuitBreaker
} from '../../models/resilience.model';
import { ResilienceService } from '../../services/resilience.service';
import { StrobeContextStore } from '../../services/strobe-context.store';

@Component({
  selector: 'app-resilience-view',
  templateUrl: './resilience-view.html',
  styleUrl: './resilience-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResilienceView {
  private static readonly KNOWN_METRIC_KEYS = new Set([
    'failureRate',
    'slowCallRate',
    'bufferedCalls',
    'failedCalls',
    'slowCalls'
  ]);

  public readonly store = inject(StrobeContextStore);
  private readonly resilienceService = inject(ResilienceService);

  public readonly breakers = signal<StrobeCircuitBreaker[]>([]);
  public readonly loading = signal<boolean>(true);
  public readonly error = signal<string | null>(null);
  public readonly busyBreaker = signal<string | null>(null);

  constructor() {
    effect(() => {
      const enabled = this.store.resilienceEnabled();
      this.store.selectedPrefix();

      untracked(() => {
        if (enabled) {
          this.loadCircuitBreakers();
        } else {
          this.breakers.set([]);
        }
      });
    });
  }

  public loadCircuitBreakers(): void {
    this.loading.set(true);
    this.error.set(null);

    this.resilienceService.getCircuitBreakers().subscribe({
      next: (data) => {
        this.breakers.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err, 'Failed to fetch circuit breaker telemetry'));
        this.loading.set(false);
      }
    });
  }

  public resetBreaker(name: string): void {
    this.busyBreaker.set(name);
    this.error.set(null);

    this.resilienceService.resetCircuitBreaker(name).subscribe({
      next: (updated) => {
        this.replaceBreaker(updated);
        this.busyBreaker.set(null);
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err, `Failed to reset circuit breaker ${name}`));
        this.busyBreaker.set(null);
      }
    });
  }

  public forceTransition(name: string, targetState: ManualTransitionState): void {
    this.busyBreaker.set(name);
    this.error.set(null);

    this.resilienceService.transitionState(name, targetState).subscribe({
      next: (updated) => {
        this.replaceBreaker(updated);
        this.busyBreaker.set(null);
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err, `Failed to transition ${name} to ${targetState}`));
        this.busyBreaker.set(null);
      }
    });
  }

  public metricNumber(value: unknown): number {
    return typeof value === 'number' && Number.isFinite(value) ? value : 0;
  }

  public extraMetrics(metrics: CircuitBreakerMetrics): Array<{ key: string; value: string }> {
    return Object.entries(metrics)
      .filter(([key]) => !ResilienceView.KNOWN_METRIC_KEYS.has(key))
      .map(([key, val]) => ({ key, value: String(val) }));
  }

  private replaceBreaker(updated: StrobeCircuitBreaker): void {
    this.breakers.update((list) =>
      list.map((item) => (item.name === updated.name ? updated : item))
    );
  }
}
