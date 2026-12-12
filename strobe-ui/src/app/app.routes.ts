import { Routes } from '@angular/router';
import { PlaceholderView } from './components/placeholder-view/placeholder-view';
import {TelemetryView} from './components/telemetry-view/telemetry-view';
import {capabilityGuard} from './guards/capability.guard';
import {MetricsView} from './components/metrics-view/metrics-view';
import {RouteManagerView} from './components/route-manager-view/route-manager-view';

export const routes: Routes = [
  {
    path: 'telemetry',
    component: TelemetryView
  },
  {
    path: 'metrics',
    component: MetricsView,
    canActivate: [capabilityGuard('metrics')]
  },
  {
    path: 'routes',
    component: RouteManagerView,
    canActivate: [capabilityGuard('gateway')]
  },
  {
    path: 'resilience',
    component: PlaceholderView,
    data: {
      title: 'Resilience & Circuit Breakers',
      description: 'Resilience4j state machine inspection and manual overrides'
    }
  },
  {
    path: 'cache',
    component: PlaceholderView,
    data: {
      title: 'Redis Cache Inspector',
      description: 'Cursor-based SCAN exploration, multi-type inspection and UNLINK eviction'
    }
  },
  { path: '', redirectTo: 'telemetry', pathMatch: 'full' },
  { path: '**', redirectTo: 'telemetry' }
];
