/**
 * ============================================================================
 * Throttler - Throttle function calls by rate limit
 * ============================================================================
 * 
 * Throttles a function to at most N calls per time window.
 * Unlike debounce (waits for silence), throttle enforces a max rate.
 */

export interface ThrottlerOptions {
  /** Max calls per window (default: 10) */
  limit?: number;
  /** Window size in ms (default: 1000) */
  window?: number;
}

export interface ThrottlerStats {
  tracked: number;
  uptime: number;
}

/**
 * Create a throttler that enforces max calls per window
 */
export function createThrottler(options: ThrottlerOptions = {}): Throttler {
  return new Throttler(options);
}

/**
 * Throttler class - Rate limit function calls
 */
export class Throttler {
  private options: Required<ThrottlerOptions>;
  private calls = new Map<string, number[]>();
  private startTime = Date.now();
  private nextKey = 0;

  constructor(options: ThrottlerOptions = {}) {
    const limit = options.limit ?? 10;
    const window = options.window ?? 1000;
    if (!Number.isInteger(limit) || limit < 0) {
      throw new RangeError('limit must be a non-negative integer');
    }
    if (!Number.isFinite(window) || window <= 0) {
      throw new RangeError('window must be > 0');
    }
    this.options = { limit, window };
  }

  /** Throttle a function */
  throttle<T extends (...args: any[]) => any>(fn: T): (...args: Parameters<T>) => ReturnType<T> | undefined {
    const key = `throttle:${++this.nextKey}`;

    return (...args: Parameters<T>) => {
      const now = Date.now();
      this.prune(now);

      const windowStart = now - this.options.window;
      const calls = (this.calls.get(key) || []).filter(t => t > windowStart);

      if (calls.length >= this.options.limit) {
        this.calls.set(key, calls);
        return undefined;
      }

      calls.push(now);
      this.calls.set(key, calls);
      return fn(...args);
    };
  }

  private prune(now: number): void {
    const windowStart = now - this.options.window;
    for (const [key, calls] of this.calls) {
      const fresh = calls.filter(t => t > windowStart);
      if (fresh.length === 0) this.calls.delete(key);
      else this.calls.set(key, fresh);
    }
  }

  /** Clear all tracked calls */
  clear(): void {
    this.calls.clear();
  }

  /** Get stats */
  stats(): ThrottlerStats {
    return {
      tracked: this.calls.size,
      uptime: Date.now() - this.startTime,
    };
  }
}
