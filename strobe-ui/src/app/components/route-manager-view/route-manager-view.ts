import { ChangeDetectionStrategy, Component, effect, inject, signal, untracked } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { extractErrorMessage } from '../../models/problem-detail.model';
import { StrobeRoute } from '../../models/route.model';
import { RouteService } from '../../services/route.service';
import { StrobeContextStore } from '../../services/strobe-context.store';

@Component({
  selector: 'app-route-manager-view',
  imports: [ReactiveFormsModule],
  templateUrl: './route-manager-view.html',
  styleUrl: './route-manager-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RouteManagerView {
  public readonly store = inject(StrobeContextStore);
  private readonly routeService = inject(RouteService);
  private readonly fb = inject(FormBuilder);

  public readonly routes = signal<StrobeRoute[]>([]);
  public readonly loading = signal<boolean>(true);
  public readonly error = signal<string | null>(null);

  public readonly showModal = signal<boolean>(false);
  public readonly submitting = signal<boolean>(false);
  public readonly modalError = signal<string | null>(null);

  public readonly routeForm: FormGroup = this.fb.group({
    id: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9_-]+$/)]],
    uri: ['', [Validators.required, Validators.pattern(/^(http|https|lb):\/\/.+$/i)]],
    path: ['', [Validators.required]],
    predicates: [''],
    filters: [''],
    enabled: [true]
  });

  constructor() {
    effect(() => {
      const enabled = this.store.gatewayEnabled();
      this.store.selectedPrefix();

      untracked(() => {
        if (enabled) {
          this.loadRoutes();
        } else {
          this.routes.set([]);
        }
      });
    });
  }

  public loadRoutes(): void {
    this.loading.set(true);
    this.error.set(null);

    this.routeService.getRoutes().subscribe({
      next: (data) => {
        this.routes.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err, 'Failed to fetch Gateway routes'));
        this.loading.set(false);
      }
    });
  }

  public isDiscoveryRoute(route: StrobeRoute): boolean {
    return route.id.startsWith('ReactiveCompositeDiscoveryClient_');
  }

  public metadataEntries(metadata?: Record<string, unknown>): Array<{ key: string; value: string }> {
    if (!metadata) {
      return [];
    }
    return Object.entries(metadata).map(([key, val]) => ({
      key,
      value: String(val)
    }));
  }

  public toggleRoute(routeId: string): void {
    this.error.set(null);
    this.routeService.toggleRoute(routeId).subscribe({
      next: (updated) => {
        this.routes.update((current) =>
          current.map((r) => (r.id === updated.id ? updated : r))
        );
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err, 'Unable to toggle route (static YAML/Discovery routes cannot be mutated)'));
      }
    });
  }

  public deleteRoute(routeId: string): void {
    this.error.set(null);
    this.routeService.deleteRoute(routeId).subscribe({
      next: () => {
        this.routes.update((current) => current.filter((r) => r.id !== routeId));
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err, 'Unable to delete route (static YAML/Discovery routes cannot be deleted)'));
      }
    });
  }

  public openModal(): void {
    this.modalError.set(null);
    this.routeForm.reset({ enabled: true });
    this.showModal.set(true);
  }

  public closeModal(): void {
    this.showModal.set(false);
  }

  public submitRoute(): void {
    if (this.routeForm.invalid) {
      this.routeForm.markAllAsTouched();
      return;
    }

    const val = this.routeForm.value;
    const predicates = val.predicates
      ? String(val.predicates).split(',').map((s) => s.trim()).filter((s) => s.length > 0)
      : [];
    const filters = val.filters
      ? String(val.filters).split(',').map((s) => s.trim()).filter((s) => s.length > 0)
      : [];

    const payload: StrobeRoute = {
      id: String(val.id).trim(),
      uri: String(val.uri).trim(),
      path: String(val.path).trim(),
      predicates,
      filters,
      metadata: {},
      enabled: Boolean(val.enabled)
    };

    this.submitting.set(true);
    this.modalError.set(null);

    this.routeService.createRoute(payload).subscribe({
      next: (created) => {
        this.routes.update((current) => {
          const exists = current.some((r) => r.id === created.id);
          return exists
            ? current.map((r) => (r.id === created.id ? created : r))
            : [...current, created];
        });
        this.submitting.set(false);
        this.closeModal();
      },
      error: (err) => {
        this.modalError.set(extractErrorMessage(err, 'Failed to register dynamic route'));
        this.submitting.set(false);
      }
    });
  }
}
