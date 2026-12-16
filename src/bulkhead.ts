/**
 * ============================================================================
 * Bulkhead - Concurrency isolation
 * ============================================================================
 * 
 * Limits concurrent executions, queues excess calls.
 * Useful for protecting APIs from overwhelming.
 */

export interface BulkheadOptions {
  /** Max concurrent executions (default: 10) */
  concurrency?: number;
  /** Max queued calls before rejecting (default: 1000; 0 disables queueing) */
  maxQueue?: number;
}

export class BulkheadFullError extends Error {
  constructor(readonly queued: number) {
    super(`Bulkhead queue is full (${queued} waiting)`);
    this.name = 'BulkheadFullError';
  }
}

export interface BulkheadStats {
  running: number;
  queued: number;
  uptime: number;
}

interface QueuedCall<T> {
  fn: () => Promise<T>;
  resolve: (value: T) => void;
  reject: (error: Error) => void;
}

/**
 * Bulkhead class - Concurrency limiting
 */
export class Bulkhead {
  private options: Required<BulkheadOptions>;
  private running = 0;
  private queue: QueuedCall<any>[] = [];
  private startTime = Date.now();

  constructor(options: BulkheadOptions = {}) {
    const concurrency = options.concurrency ?? 10;
    if (!Number.isInteger(concurrency) || concurrency < 1) {
      throw new RangeError('concurrency must be a positive integer');
    }
    const maxQueue = options.maxQueue ?? 1000;
    if (!Number.isInteger(maxQueue) || maxQueue < 0) {
      throw new RangeError('maxQueue must be a non-negative integer');
    }
    this.options = { concurrency, maxQueue };
  }

  /** Check if at capacity */
  isFull(): boolean {
    return this.running >= this.options.concurrency;
  }

  /** Execute function, respecting concurrency limit */
  async run<T>(fn: () => Promise<T>): Promise<T> {
    if (this.running >= this.options.concurrency && this.queue.length >= this.options.maxQueue) {
      return Promise.reject(new BulkheadFullError(this.queue.length));
    }
    return new Promise<T>((resolve, reject) => {
      this.queue.push({ fn, resolve, reject });
      this.drain();
    });
  }

  private drain(): void {
    while (this.running < this.options.concurrency && this.queue.length > 0) {
      const next = this.queue.shift()!;
      this.running++;
      void (async () => {
        try {
          next.resolve(await next.fn());
        } catch (error) {
          next.reject(error as Error);
        } finally {
          this.running--;
          this.drain();
        }
      })();
    }
  }

  /** Get current stats */
  getStatus(): BulkheadStats {
    return {
      running: this.running,
      queued: this.queue.length,
      uptime: Date.now() - this.startTime,
    };
  }
}

/**
 * Create a bulkhead instance
 */
export function createBulkhead(options: BulkheadOptions = {}): Bulkhead {
  return new Bulkhead(options);
}
