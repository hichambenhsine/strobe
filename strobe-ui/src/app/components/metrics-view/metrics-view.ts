import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, untracked } from '@angular/core';
import { StrobeJvmMetrics } from '../../models/metrics.model';
import { MetricsStreamService } from '../../services/metrics-stream.service';
import { StrobeContextStore } from '../../services/strobe-context.store';

interface ChartGeometry {
  polylinePoints: string;
  areaPoints: string;
}

@Component({
  selector: 'app-metrics-view',
  templateUrl: './metrics-view.html',
  styleUrl: './metrics-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MetricsView {
  private static readonly SVG_WIDTH = 600;
  private static readonly SVG_HEIGHT = 160;
  private static readonly SVG_PAD_Y = 12;

  public readonly store = inject(StrobeContextStore);
  public readonly stream = inject(MetricsStreamService);
  private readonly destroyRef = inject(DestroyRef);

  public readonly heapChart = computed<ChartGeometry>(() =>
    this.buildChartGeometry(this.stream.history(), (m) => m.heap.usagePercent)
  );

  public readonly cpuChart = computed<ChartGeometry>(() =>
    this.buildChartGeometry(this.stream.history(), (m) => m.cpu.processCpuPercent)
  );

  constructor() {
    effect(() => {
      const enabled = this.store.metricsEnabled();
      const prefix = this.store.selectedPrefix();

      untracked(() => {
        if (enabled) {
          this.stream.connect(prefix);
        } else {
          this.stream.disconnect();
        }
      });
    });

    this.destroyRef.onDestroy(() => {
      this.stream.disconnect();
    });
  }

  public formatBytes(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes < 0) {
      return 'Unbounded';
    }
    const gb = 1024 * 1024 * 1024;
    const mb = 1024 * 1024;
    if (bytes >= gb) {
      return `${(bytes / gb).toFixed(2)} GB`;
    }
    return `${(bytes / mb).toFixed(1)} MB`;
  }

  public formatUptime(ms: number): string {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  }

  private buildChartGeometry(
    samples: StrobeJvmMetrics[],
    extractor: (sample: StrobeJvmMetrics) => number
  ): ChartGeometry {
    if (samples.length === 0) {
      return { polylinePoints: '', areaPoints: '' };
    }

    const usableHeight = MetricsView.SVG_HEIGHT - 2 * MetricsView.SVG_PAD_Y;
    const baseY = MetricsView.SVG_HEIGHT - MetricsView.SVG_PAD_Y;

    const toY = (percent: number): number => {
      const clamped = Math.max(0, Math.min(100, percent));
      return Number((MetricsView.SVG_PAD_Y + (1 - clamped / 100) * usableHeight).toFixed(1));
    };

    // Guard against division by zero when only a single sample exists
    if (samples.length === 1) {
      const y = toY(extractor(samples[0]));
      const line = `0,${y} ${MetricsView.SVG_WIDTH},${y}`;
      const area = `0,${baseY} ${line} ${MetricsView.SVG_WIDTH},${baseY}`;
      return { polylinePoints: line, areaPoints: area };
    }

    const stepX = MetricsView.SVG_WIDTH / (samples.length - 1);
    const coords = samples.map((sample, idx) => {
      const x = Number((idx * stepX).toFixed(1));
      const y = toY(extractor(sample));
      return `${x},${y}`;
    });

    const polylinePoints = coords.join(' ');
    const areaPoints = `0,${baseY} ${polylinePoints} ${MetricsView.SVG_WIDTH},${baseY}`;
    return { polylinePoints, areaPoints };
  }
}
