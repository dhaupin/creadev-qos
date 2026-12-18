"use strict";
/**
 * ============================================================================
 * Throttler - Throttle function calls by rate limit
 * ============================================================================
 *
 * Throttles a function to at most N calls per time window.
 * Unlike debounce (waits for silence), throttle enforces a max rate.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Throttler = void 0;
exports.createThrottler = createThrottler;
/**
 * Create a throttler that enforces max calls per window
 */
function createThrottler(options = {}) {
    return new Throttler(options);
}
/**
 * Throttler class - Rate limit function calls
 */
class Throttler {
    constructor(options = {}) {
        this.calls = new Map();
        this.startTime = Date.now();
        this.nextKey = 0;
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
    throttle(fn) {
        const key = `throttle:${++this.nextKey}`;
        return (...args) => {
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
    prune(now) {
        const windowStart = now - this.options.window;
        for (const [key, calls] of this.calls) {
            const fresh = calls.filter(t => t > windowStart);
            if (fresh.length === 0)
                this.calls.delete(key);
            else
                this.calls.set(key, fresh);
        }
    }
    /** Clear all tracked calls */
    clear() {
        this.calls.clear();
    }
    /** Get stats */
    stats() {
        return {
            tracked: this.calls.size,
            uptime: Date.now() - this.startTime,
        };
    }
}
exports.Throttler = Throttler;
