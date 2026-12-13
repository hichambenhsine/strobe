export interface StrobeCacheKeySummary {
  key: string;
  type: string;
  ttlSeconds: number;
}

export interface StrobeCacheScanResult {
  cursor: string;
  keys: StrobeCacheKeySummary[];
  hasMore: boolean;
}

export interface ZSetEntry {
  score: number;
  value: string;
}

export interface StrobeCacheEntry {
  key: string;
  type: string;
  ttlSeconds: number;
  encoding: string;
  sizeBytes: number;
  truncated: boolean;
  value: string | Record<string, string> | string[] | ZSetEntry[];
}

export interface StrobeCachePurgeResult {
  deletedCount: number;
  pattern: string;
  nextCursor: string;
  completed: boolean;
}
