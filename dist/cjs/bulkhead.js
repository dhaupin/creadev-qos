"use strict";
/**
 * ============================================================================
 * Bulkhead - Concurrency isolation
 * ============================================================================
 *
 * Limits concurrent executions, queues excess calls.
 * Useful for protecting APIs from overwhelming.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Bulkhead = exports.BulkheadFullError = void 0;
exports.createBulkhead = createBulkhead;
class BulkheadFullError extends Error {
    constructor(queued) {
        super(`Bulkhead queue is full (${queued} waiting)`);
        this.queued = queued;
        this.name = 'BulkheadFullError';
    }
}
exports.BulkheadFullError = BulkheadFullError;
/**
 * Bulkhead class - Concurrency limiting
 */
class Bulkhead {
    constructor(options = {}) {
        this.running = 0;
        this.queue = [];
        this.startTime = Date.now();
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
    isFull() {
        return this.running >= this.options.concurrency;
    }
    /** Execute function, respecting concurrency limit */
    async run(fn) {
        if (this.running >= this.options.concurrency && this.queue.length >= this.options.maxQueue) {
            return Promise.reject(new BulkheadFullError(this.queue.length));
        }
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
exports.Bulkhead = Bulkhead;
/**
 * Create a bulkhead instance
 */
function createBulkhead(options = {}) {
    return new Bulkhead(options);
}
