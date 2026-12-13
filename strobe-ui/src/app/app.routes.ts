import { Routes } from '@angular/router';
import {TelemetryView} from './components/telemetry-view/telemetry-view';
import {capabilityGuard} from './guards/capability.guard';
import {MetricsView} from './components/metrics-view/metrics-view';
import {RouteManagerView} from './components/route-manager-view/route-manager-view';
import {ResilienceView} from './components/resilience-view/resilience-view';
import {CacheView} from './components/cache-view/cache-view';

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
    component: ResilienceView,
    canActivate: [capabilityGuard('resilience')]
  },
  {
    path: 'cache',
    component: CacheView,
    canActivate: [capabilityGuard('cache')]
  },
  { path: '', redirectTo: 'telemetry', pathMatch: 'full' },
  { path: '**', redirectTo: 'telemetry' }
];
