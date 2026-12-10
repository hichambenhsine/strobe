/**
 * TypeScript contracts mirroring backend StrobeJvmMetricsDto.
 */

export interface HeapMetrics {
  usedBytes: number;
  committedBytes: number;
  maxBytes: number;
  usagePercent: number;
}

export interface NonHeapMetrics {
  usedBytes: number;
  committedBytes: number;
}

export interface CpuMetrics {
  processCpuPercent: number;
  systemCpuPercent: number;
  availableProcessors: number;
}

export interface ThreadMetrics {
  liveCount: number;
  daemonCount: number;
  peakCount: number;
}

export interface GcMetrics {
  totalCollections: number;
  totalTimeMs: number;
}

export interface StrobeJvmMetrics {
  timestamp: string;
  uptimeMs: number;
  heap: HeapMetrics;
  nonHeap: NonHeapMetrics;
  cpu: CpuMetrics;
  threads: ThreadMetrics;
  gc: GcMetrics;
}
