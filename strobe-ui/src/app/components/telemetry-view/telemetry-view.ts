import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { extractErrorMessage } from '../../models/problem-detail.model';
import {
  ActuatorDiskDetails,
  ActuatorHealthResponse,
  ActuatorInfoResponse
} from '../../models/telemetry.model';
import { StrobeContextStore } from '../../services/strobe-context.store';
import { TelemetryService } from '../../services/telemetry.service';

interface SubsystemViewModel {
  name: string;
  status: string;
}

interface CapabilityViewModel {
  key: string;
  enabledLabel: string;
  isPositive: boolean;
  meta: string;
}

@Component({
  selector: 'app-telemetry-view',
  templateUrl: './telemetry-view.html',
  styleUrl: './telemetry-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TelemetryView {
  public readonly store = inject(StrobeContextStore);
  private readonly telemetryService = inject(TelemetryService);

  public readonly healthData = signal<ActuatorHealthResponse | null>(null);
  public readonly healthLoading = signal<boolean>(false);
  public readonly healthError = signal<string | null>(null);

  public readonly infoData = signal<ActuatorInfoResponse | null>(null);
  public readonly infoLoading = signal<boolean>(false);

  public readonly subsystemList = computed<SubsystemViewModel[]>(() => {
    const components = this.healthData()?.components;
    if (!components) {
      return [];
    }
    return Object.entries(components).map(([name, comp]) => ({
      name,
      status: comp.status
    }));
  });

  public readonly diskMetrics = computed(() => {
    const disk = this.healthData()?.components?.['diskSpace']?.details as ActuatorDiskDetails | undefined;
    if (!disk || typeof disk.total !== 'number' || disk.total <= 0) {
      return null;
    }

    const bytesPerGb = 1024 * 1024 * 1024;
    const usedBytes = Math.max(0, disk.total - disk.free);
    const totalGb = (disk.total / bytesPerGb).toFixed(1);
    const freeGb = (disk.free / bytesPerGb).toFixed(1);
    const usedGb = (usedBytes / bytesPerGb).toFixed(1);
    const usagePercent = Math.min(100, Math.round((usedBytes / disk.total) * 100));

    return { totalGb, freeGb, usedGb, usagePercent };
  });

  public readonly hasBuildOrGitInfo = computed(() => {
    const info = this.infoData();
    return Boolean(info && (info.build || info.git || Object.keys(info).length > 0));
  });

  public readonly capabilityList = computed<CapabilityViewModel[]>(() => {
    const caps = this.store.metadata()?.capabilities;
    if (!caps) {
      return [];
    }

    const list: CapabilityViewModel[] = [];
    if (caps.core) {
      list.push({
        key: 'core',
        enabledLabel: caps.core.readOnly ? 'READ-ONLY' : 'READ-WRITE',
        isPositive: !caps.core.readOnly,
        meta: 'governance policy'
      });
    }
    if (caps.actuator) {
      list.push({
        key: 'actuator',
        enabledLabel: caps.actuator.enabled ? 'ACTIVE' : 'DISABLED',
        isPositive: caps.actuator.enabled,
        meta: caps.actuator.basePath
      });
    }
    if (caps.gateway) {
      list.push({
        key: 'gateway',
        enabledLabel: caps.gateway.enabled ? 'ACTIVE' : 'DISABLED',
        isPositive: caps.gateway.enabled,
        meta: caps.gateway.provider
      });
    }
    if (caps.resilience) {
      list.push({
        key: 'resilience',
        enabledLabel: caps.resilience.enabled ? 'ACTIVE' : 'DISABLED',
        isPositive: caps.resilience.enabled,
        meta: caps.resilience.provider
      });
    }
    if (caps.cache) {
      list.push({
        key: 'cache',
        enabledLabel: caps.cache.enabled ? 'ACTIVE' : 'DISABLED',
        isPositive: caps.cache.enabled,
        meta: caps.cache.provider
      });
    }
    if (caps.metrics) {
      list.push({
        key: 'metrics',
        enabledLabel: caps.metrics.enabled ? 'ACTIVE' : 'DISABLED',
        isPositive: caps.metrics.enabled,
        meta: `${caps.metrics.provider} (${caps.metrics.transport ?? 'sse'})`
      });
    }
    return list;
  });

  constructor() {
    // Re-fetch telemetry whenever HATEOAS links or target context change
    effect(() => {
      const canHealth = this.store.hasHealthLink();
      const canInfo = this.store.hasInfoLink();

      untracked(() => {
        if (canHealth) {
          this.loadHealth();
        } else {
          this.healthData.set(null);
          this.healthError.set(null);
        }

        if (canInfo) {
          this.loadInfo();
        } else {
          this.infoData.set(null);
        }
      });
    });
  }

  public refreshTelemetry(): void {
    if (this.store.hasHealthLink()) {
      this.loadHealth();
    }
    if (this.store.hasInfoLink()) {
      this.loadInfo();
    }
  }

  private loadHealth(): void {
    this.healthLoading.set(true);
    this.healthError.set(null);

    this.telemetryService.getHealth().subscribe({
      next: (data) => {
        this.healthData.set(data);
        this.healthLoading.set(false);
      },
      error: (err) => {
        this.healthError.set(extractErrorMessage(err, 'Failed to query Actuator /health endpoint'));
        this.healthLoading.set(false);
      }
    });
  }

  private loadInfo(): void {
    this.infoLoading.set(true);
    this.telemetryService.getInfo().subscribe({
      next: (data) => {
        this.infoData.set(data);
        this.infoLoading.set(false);
      },
      error: () => {
        this.infoData.set(null);
        this.infoLoading.set(false);
      }
    });
  }
}
