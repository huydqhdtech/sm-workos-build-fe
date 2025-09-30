// Global cache for BaseDataTypeComponent
interface CacheItem<T> {
  data: T;
  timestamp: number;
  isPending: boolean;
  error: unknown;
}

class GlobalDataCache {
  private cache = new Map<string, CacheItem<unknown>>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  getCachedData<T>(
    key: string, 
    hookResult: { data: T; isPending: boolean; error: unknown }
  ): CacheItem<T> {
    const now = Date.now();
    const cached = this.cache.get(key) as CacheItem<T> | undefined;
    
    // Return cached data if it's still valid and not pending
    if (cached && (now - cached.timestamp < this.CACHE_DURATION) && !cached.isPending && cached.data) {
      return cached;
    }
    
    // Update cache with new data
    const newCacheItem: CacheItem<T> = {
      data: hookResult.data,
      timestamp: now,
      isPending: hookResult.isPending,
      error: hookResult.error,
    };
    
    this.cache.set(key, newCacheItem);
    return newCacheItem;
  }

  clearCache(): void {
    this.cache.clear();
  }

  // Optional: Clear expired entries
  clearExpiredCache(): void {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp >= this.CACHE_DURATION) {
        this.cache.delete(key);
      }
    }
  }
}

// Global singleton instance
export const globalDataCache = new GlobalDataCache();