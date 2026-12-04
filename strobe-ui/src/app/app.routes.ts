import { Routes } from '@angular/router';
import { PlaceholderView } from './components/placeholder-view/placeholder-view';

export const routes: Routes = [
  {
    path: 'telemetry',
    component: PlaceholderView,
    data: {
      title: 'System Telemetry',
      description: 'Actuator health diagnostics and host build information'
    }
  },
  {
    path: 'metrics',
    component: PlaceholderView,
    data: {
      title: 'Live JVM Metrics',
      description: 'Real-time Server-Sent Events stream for CPU, Heap, Threads and GC'
    }
  },
  {
    path: 'routes',
    component: PlaceholderView,
    data: {
      title: 'Gateway Route Manager',
      description: 'Dynamic Spring Cloud Gateway routing definitions and hot reloads'
    }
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
