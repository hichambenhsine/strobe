import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import {
  ActuatorDiscoveryResponse,
  ActuatorLink,
  StrobeMetadata,
  StrobeTargetService
} from '../models/metadata.model';
import { extractErrorMessage } from '../models/problem-detail.model';

interface RouteSummary {
  id: string;
  uri: string;
  path: string;
  enabled: boolean;
}

/**
 * Central Signal-based state store managing Strobe capability discovery,
 * HATEOAS Actuator links, read-only enforcement, and Gateway target switching.
 */
@Injectable({ providedIn: 'root' })
export class StrobeContextStore {
  private readonly http = inject(HttpClient);

  public readonly selectedPrefix = signal<string>('');
  public readonly targets = signal<StrobeTargetService[]>([
    { id: 'host', label: 'Host Instance', prefix: '' }
  ]);

  public readonly metadata = signal<StrobeMetadata | null>(null);
  public readonly actuatorLinks = signal<Record<string, ActuatorLink>>({});
  public readonly loading = signal<boolean>(true);
  public readonly error = signal<string | null>(null);

  public readonly applicationName = computed(() => this.metadata()?.applicationName ?? 'strobe-host');
  public readonly readOnly = computed(() => this.metadata()?.capabilities?.core?.readOnly ?? false);

  public readonly actuatorEnabled = computed(() => this.metadata()?.capabilities?.actuator?.enabled ?? false);
  public readonly actuatorBasePath = computed(() => this.metadata()?.capabilities?.actuator?.basePath ?? '/actuator');
  public readonly hasHealthLink = computed(() => this.actuatorEnabled() && Boolean(this.actuatorLinks()['health']));
  public readonly hasInfoLink = computed(() => this.actuatorEnabled() && Boolean(this.actuatorLinks()['info']));

  public readonly gatewayEnabled = computed(() => this.metadata()?.capabilities?.gateway?.enabled ?? false);
  public readonly resilienceEnabled = computed(() => this.metadata()?.capabilities?.resilience?.enabled ?? false);
  public readonly cacheEnabled = computed(() => this.metadata()?.capabilities?.cache?.enabled ?? false);
  public readonly metricsEnabled = computed(() => this.metadata()?.capabilities?.metrics?.enabled ?? false);

  public apiUrl(path: string): string {
    return `${this.selectedPrefix()}${path}`;
  }

  public initialize(): void {
    this.loadHostTargetsAndContext();
  }

  public selectTarget(prefix: string): void {
    this.selectedPrefix.set(prefix);
    this.loadTargetMetadata(prefix);
  }

  public refreshCurrentContext(): void {
    this.loadTargetMetadata(this.selectedPrefix());
  }

  private loadHostTargetsAndContext(): void {
    this.loading.set(true);
    this.error.set(null);

    this.http.get<StrobeMetadata>('/strobe/api/metadata').subscribe({
      next: (meta) => {
        this.metadata.set(meta);
        this.targets.set([
          { id: 'host', label: `${meta.applicationName} (Host)`, prefix: '' }
        ]);

        if (meta.capabilities?.gateway?.enabled) {
          this.discoverGatewayTargets(meta.applicationName);
        }

        if (meta.capabilities?.actuator?.enabled) {
          this.discoverActuatorLinks('', meta.capabilities.actuator.basePath);
        } else {
          this.actuatorLinks.set({});
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err, 'Failed to load Strobe host metadata'));
        this.loading.set(false);
      }
    });
  }

  private loadTargetMetadata(prefix: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.actuatorLinks.set({});

    this.http.get<StrobeMetadata>(`${prefix}/strobe/api/metadata`).subscribe({
      next: (meta) => {
        this.metadata.set(meta);
        if (meta.capabilities?.actuator?.enabled) {
          this.discoverActuatorLinks(prefix, meta.capabilities.actuator.basePath);
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.metadata.set(null);
        this.error.set(extractErrorMessage(err, 'Target instance does not expose Strobe API'));
        this.loading.set(false);
      }
    });
  }

  private discoverGatewayTargets(hostAppName: string): void {
    this.http.get<RouteSummary[]>('/strobe/api/routes').subscribe({
      next: (routes) => {
        const discovered: StrobeTargetService[] = [
          { id: 'host', label: `${hostAppName} (Host)`, prefix: '' }
        ];

        for (const route of routes) {
          if (!route.enabled || !route.path || !route.path.endsWith('/**')) {
            continue;
          }
          const cleanPrefix = route.path.slice(0, -3);
          const serviceLabel = cleanPrefix.replace(/^\//, '');
          if (!serviceLabel || serviceLabel.toLowerCase() === hostAppName.toLowerCase()) {
            continue;
          }
          discovered.push({
            id: route.id,
            label: serviceLabel,
            prefix: cleanPrefix
          });
        }
        this.targets.set(discovered);
      }
    });
  }

  private discoverActuatorLinks(prefix: string, basePath: string): void {
    this.http.get<ActuatorDiscoveryResponse>(`${prefix}${basePath}`).subscribe({
      next: (res) => {
        this.actuatorLinks.set(res._links ?? {});
      },
      error: () => {
        this.actuatorLinks.set({});
      }
    });
  }
}
