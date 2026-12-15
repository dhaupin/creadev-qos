/**
 * ============================================================================
 * Bulkhead - Concurrency isolation
 * ============================================================================
 *
 * Limits concurrent executions, queues excess calls.
 * Useful for protecting APIs from overwhelming.
 */
/**
 * Bulkhead class - Concurrency limiting
 */
export class Bulkhead {
    constructor(options = {}) {
        this.running = 0;
        this.queue = [];
        this.startTime = Date.now();
        const concurrency = options.concurrency ?? 10;
        if (!Number.isInteger(concurrency) || concurrency < 1) {
            throw new RangeError('concurrency must be a positive integer');
        }
        this.options = { concurrency };
    }
    /** Check if at capacity */
    isFull() {
        return this.running >= this.options.concurrency;
    }
    /** Execute function, respecting concurrency limit */
    async run(fn) {
        return new Promise((resolve, reject) => {
            this.queue.push({ fn, resolve, reject });
            this.drain();
        });
    }
    drain() {
        while (this.running < this.options.concurrency && this.queue.length > 0) {
            const next = this.queue.shift();
            this.running++;
            void (async () => {
                try {
                    next.resolve(await next.fn());
                }
                catch (error) {
                    next.reject(error);
                }
                finally {
                    this.running--;
                    this.drain();
                }
            })();
        }
    }
    /** Get current stats */
    getStatus() {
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
export function createBulkhead(options = {}) {
    return new Bulkhead(options);
}
