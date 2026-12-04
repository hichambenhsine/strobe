import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { StrobeContextStore } from '../../services/strobe-context.store';

@Component({
  selector: 'app-placeholder-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="panel">
      <div class="panel-header">
        <div>
          <h2>{{ title() }}</h2>
          <p class="panel-subtitle">{{ description() }}</p>
        </div>
        <span class="mono-pill">Target: {{ store.applicationName() }}</span>
      </div>

      <div class="panel-body">
        <div class="info-grid">
          <div class="info-item">
            <span class="label">API Prefix</span>
            <code class="mono-code">{{ store.selectedPrefix() || '/' }}</code>
          </div>
          <div class="info-item">
            <span class="label">Read-Only Policy</span>
            <span class="badge" [class.badge-warn]="store.readOnly()" [class.badge-up]="!store.readOnly()">
              {{ store.readOnly() ? 'READ-ONLY' : 'READ-WRITE' }}
            </span>
          </div>
          <div class="info-item">
            <span class="label">Actuator Discovery</span>
            <code class="mono-code">{{ store.actuatorEnabled() ? store.actuatorBasePath() : 'Disabled' }}</code>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .panel {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 8px;
      box-shadow: var(--shadow-card);
    }
    .panel-header {
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      justify-content: space-between;
      align-items: center;
      h2 { margin: 0; font-size: 1.05rem; font-weight: 600; }
      .panel-subtitle { margin: 0.25rem 0 0; font-size: 0.82rem; color: var(--text-muted); }
    }
    .panel-body { padding: 1.5rem; }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }
    .info-item {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      padding: 0.9rem;
      background: var(--bg-canvas);
      border: 1px solid var(--border-subtle);
      border-radius: 6px;
      .label { font-size: 0.75rem; font-weight: 500; color: var(--text-muted); text-transform: uppercase; }
    }
    .mono-pill, .mono-code {
      font-family: var(--font-mono);
      font-size: 0.78rem;
      background: var(--bg-subtle);
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      width: fit-content;
    }
    .badge {
      font-size: 0.72rem;
      font-weight: 600;
      padding: 0.2rem 0.55rem;
      border-radius: 9999px;
      width: fit-content;
      border: 1px solid transparent;
      &.badge-up { background: var(--status-up-bg); color: var(--status-up-text); border-color: var(--status-up-border); }
      &.badge-warn { background: var(--status-warn-bg); color: var(--status-warn-text); border-color: var(--status-warn-border); }
    }
  `]
})
export class PlaceholderView {
  public readonly store = inject(StrobeContextStore);
  public readonly title = input<string>('Module Overview');
  public readonly description = input<string>('Capability view initialized');
}
