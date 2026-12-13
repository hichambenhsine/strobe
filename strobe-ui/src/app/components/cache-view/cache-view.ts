import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  StrobeCacheEntry,
  StrobeCacheKeySummary,
  StrobeCachePurgeResult,
  ZSetEntry
} from '../../models/cache.model';
import { extractErrorMessage } from '../../models/problem-detail.model';
import { CacheService } from '../../services/cache.service';
import { StrobeContextStore } from '../../services/strobe-context.store';

@Component({
  selector: 'app-cache-view',
  imports: [FormsModule],
  templateUrl: './cache-view.html',
  styleUrl: './cache-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CacheView {
  public readonly store = inject(StrobeContextStore);
  private readonly cacheService = inject(CacheService);

  public readonly searchPattern = signal<string>('*');
  public readonly keys = signal<StrobeCacheKeySummary[]>([]);
  public readonly nextCursor = signal<string>('0');
  public readonly hasMore = signal<boolean>(false);
  public readonly scanLoading = signal<boolean>(false);
  public readonly scanError = signal<string | null>(null);

  public readonly selectedKey = signal<string | null>(null);
  public readonly selectedEntry = signal<StrobeCacheEntry | null>(null);
  public readonly entryLoading = signal<boolean>(false);
  public readonly entryError = signal<string | null>(null);

  public readonly showPurgeModal = signal<boolean>(false);
  public readonly purgePattern = signal<string>('');
  public readonly purgeResult = signal<StrobeCachePurgeResult | null>(null);
  public readonly purgeError = signal<string | null>(null);
  public readonly purgeBusy = signal<boolean>(false);

  public readonly formattedStringValue = computed<string>(() => {
    const entry = this.selectedEntry();
    if (!entry || typeof entry.value !== 'string') {
      return '';
    }
    // Never attempt JSON.parse on truncated payloads (partial JSON triggers SyntaxError)
    if (entry.encoding === 'JSON' && !entry.truncated) {
      try {
        return JSON.stringify(JSON.parse(entry.value), null, 2);
      } catch {
        return entry.value;
      }
    }
    return entry.value;
  });

  public readonly hashEntries = computed<Array<{ field: string; value: string }>>(() => {
    const entry = this.selectedEntry();
    if (!entry || entry.encoding !== 'STRUCTURED_HASH' || typeof entry.value !== 'object' || Array.isArray(entry.value)) {
      return [];
    }
    return Object.entries(entry.value as Record<string, string>).map(([field, value]) => ({ field, value }));
  });

  public readonly listEntries = computed<string[]>(() => {
    const entry = this.selectedEntry();
    if (!entry || (entry.encoding !== 'STRUCTURED_LIST' && entry.encoding !== 'STRUCTURED_SET')) {
      return [];
    }
    return Array.isArray(entry.value) ? (entry.value as string[]) : [];
  });

  public readonly zsetEntries = computed<ZSetEntry[]>(() => {
    const entry = this.selectedEntry();
    if (!entry || entry.encoding !== 'STRUCTURED_ZSET') {
      return [];
    }
    return Array.isArray(entry.value) ? (entry.value as ZSetEntry[]) : [];
  });

  constructor() {
    effect(() => {
      const enabled = this.store.cacheEnabled();
      this.store.selectedPrefix();

      untracked(() => {
        this.selectedKey.set(null);
        this.selectedEntry.set(null);
        if (enabled) {
          this.startNewScan();
        } else {
          this.keys.set([]);
        }
      });
    });
  }

  public startNewScan(): void {
    this.keys.set([]);
    this.nextCursor.set('0');
    this.hasMore.set(false);
    this.fetchScanPage('0', false);
  }

  public loadNextPage(): void {
    if (!this.hasMore() || this.scanLoading()) {
      return;
    }
    this.fetchScanPage(this.nextCursor(), true);
  }

  public inspectKey(key: string): void {
    this.selectedKey.set(key);
    this.entryLoading.set(true);
    this.entryError.set(null);

    this.cacheService.getEntry(key).subscribe({
      next: (entry) => {
        this.selectedEntry.set(entry);
        this.entryLoading.set(false);
      },
      error: (err) => {
        this.selectedEntry.set(null);
        this.entryError.set(extractErrorMessage(err, `Failed to inspect key "${key}"`));
        this.entryLoading.set(false);
      }
    });
  }

  public unlinkSelectedKey(): void {
    const key = this.selectedKey();
    if (!key) {
      return;
    }
    this.entryError.set(null);

    this.cacheService.unlinkKey(key).subscribe({
      next: () => {
        this.keys.update((list) => list.filter((k) => k.key !== key));
        this.selectedKey.set(null);
        this.selectedEntry.set(null);
      },
      error: (err) => {
        this.entryError.set(extractErrorMessage(err, `Failed to unlink key "${key}"`));
      }
    });
  }

  public openPurgeModal(): void {
    this.purgeError.set(null);
    this.purgeResult.set(null);
    this.purgePattern.set('');
    this.showPurgeModal.set(true);
  }

  public closePurgeModal(): void {
    this.showPurgeModal.set(false);
  }

  public executePurge(cursor = '0'): void {
    const pattern = this.purgePattern().trim();
    this.purgeBusy.set(true);
    this.purgeError.set(null);

    this.cacheService.purgeByPattern(pattern, cursor).subscribe({
      next: (res) => {
        this.purgeResult.set(res);
        this.purgeBusy.set(false);
        this.startNewScan();
      },
      error: (err) => {
        this.purgeError.set(extractErrorMessage(err, 'Failed to purge cache keys'));
        this.purgeBusy.set(false);
      }
    });
  }

  public formatTtl(ttlSeconds: number): string {
    if (ttlSeconds === -1) {
      return 'Persistent';
    }
    if (ttlSeconds === -2) {
      return 'Expired';
    }
    return `${ttlSeconds}s`;
  }

  public formatBytes(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  public isBinaryEncoding(encoding: string): boolean {
    return encoding === 'JDK_SERIALIZED' || encoding === 'GZIP_BINARY' || encoding === 'BINARY';
  }

  private fetchScanPage(cursor: string, append: boolean): void {
    this.scanLoading.set(true);
    this.scanError.set(null);

    this.cacheService.scanKeys(this.searchPattern(), cursor, 50).subscribe({
      next: (res) => {
        if (append) {
          this.keys.update((prev) => {
            const seen = new Set(prev.map((k) => k.key));
            const merged = [...prev];
            for (const item of res.keys) {
              if (!seen.has(item.key)) {
                merged.push(item);
              }
            }
            return merged;
          });
        } else {
          this.keys.set(res.keys);
        }
        this.nextCursor.set(res.cursor);
        this.hasMore.set(res.hasMore);
        this.scanLoading.set(false);
      },
      error: (err) => {
        this.scanError.set(extractErrorMessage(err, 'Failed to scan Redis keys'));
        this.scanLoading.set(false);
      }
    });
  }
}
