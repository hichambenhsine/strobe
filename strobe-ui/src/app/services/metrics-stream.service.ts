import { Injectable, OnDestroy, computed, signal } from '@angular/core';
import { StrobeJvmMetrics } from '../models/metrics.model';

/**
 * Signal-based Server-Sent Events (SSE) client managing live JVM metrics streaming.
 * Enforces a bounded 60-sample ring buffer and deterministic EventSource teardown.
 */
@Injectable({ providedIn: 'root' })
export class MetricsStreamService implements OnDestroy {
  private static readonly MAX_HISTORY = 60;

  private eventSource: EventSource | null = null;

  public readonly history = signal<StrobeJvmMetrics[]>([]);
  public readonly connected = signal<boolean>(false);
  public readonly paused = signal<boolean>(false);
  public readonly error = signal<string | null>(null);

  public readonly latest = computed<StrobeJvmMetrics | null>(() => {
    const items = this.history();
    return items.length > 0 ? items[items.length - 1] : null;
  });

  /**
   * Closes any active EventSource, resets history, and opens a fresh SSE stream for the target prefix.
   *
   * @param prefix Target microservice API prefix ("" for local host, "/SERVICE" for Gateway proxy).
   */
  public connect(prefix: string): void {
    this.disconnect();
    this.history.set([]);
    this.error.set(null);
    this.paused.set(false);

    const streamUrl = `${prefix}/strobe/api/metrics/stream`;
    const source = new EventSource(streamUrl);
    this.eventSource = source;

    source.onopen = () => {
      this.connected.set(true);
      this.error.set(null);
    };

    source.addEventListener('jvm-metrics', (event: MessageEvent<string>) => {
      if (this.paused()) {
        return;
      }
      try {
        const sample = JSON.parse(event.data) as StrobeJvmMetrics;
        this.history.update((current) => {
          const updated = [...current, sample];
          return updated.length > MetricsStreamService.MAX_HISTORY
            ? updated.slice(-MetricsStreamService.MAX_HISTORY)
            : updated;
        });
      } catch {
        this.error.set('Received malformed metrics payload from stream');
      }
    });

    source.onerror = () => {
      this.connected.set(false);
      if (source.readyState === EventSource.CLOSED) {
        this.error.set('Metrics SSE stream closed by host');
      } else {
        this.error.set('Metrics SSE connection interrupted; attempting reconnect...');
      }
    };
  }

  public togglePause(): void {
    this.paused.update((value) => !value);
  }

  public clearHistory(): void {
    this.history.set([]);
  }

  public disconnect(): void {
    if (this.eventSource !== null) {
      this.eventSource.close();
      this.eventSource = null;
    }
    this.connected.set(false);
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
