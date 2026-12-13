import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  StrobeCacheEntry,
  StrobeCachePurgeResult,
  StrobeCacheScanResult
} from '../models/cache.model';
import { StrobeContextStore } from './strobe-context.store';

/**
 * Service consuming Redis Cache Inspector endpoints with strict HttpParams encoding.
 */
@Injectable({ providedIn: 'root' })
export class CacheService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(StrobeContextStore);

  public scanKeys(pattern: string, cursor: string, limit = 50): Observable<StrobeCacheScanResult> {
    const params = new HttpParams()
      .set('pattern', pattern || '*')
      .set('cursor', cursor || '0')
      .set('limit', String(limit));

    return this.http.get<StrobeCacheScanResult>(this.store.apiUrl('/strobe/api/cache/keys'), { params });
  }

  public getEntry(key: string): Observable<StrobeCacheEntry> {
    const params = new HttpParams().set('key', key);
    return this.http.get<StrobeCacheEntry>(this.store.apiUrl('/strobe/api/cache/entry'), { params });
  }

  public unlinkKey(key: string): Observable<void> {
    const params = new HttpParams().set('key', key);
    return this.http.delete<void>(this.store.apiUrl('/strobe/api/cache/entry'), { params });
  }

  public purgeByPattern(pattern: string, cursor = '0'): Observable<StrobeCachePurgeResult> {
    const params = new HttpParams()
      .set('pattern', pattern)
      .set('cursor', cursor);

    return this.http.delete<StrobeCachePurgeResult>(this.store.apiUrl('/strobe/api/cache/keys'), { params });
  }
}
