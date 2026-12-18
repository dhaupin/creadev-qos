"use strict";
/**
 * ============================================================================
 * Retry Utilities
 * ============================================================================
 *
 * PURPOSE:
 * Retry with exponential backoff for async operations.
 *
 * USAGE:
 * ```typescript
 * import { withRetry, retryable, CircuitBreaker } from '@creadev.org/qos/retry';
 *
 * // Retry with defaults
 * const result = await withRetry(() => fetchData(), { retries: 3 });
 *
 * // Circuit breaker
 * const breaker = new CircuitBreaker({ failureThreshold: 5 });
 * await breaker.execute(() => riskyOperation());
 * ```
 *
 * ============================================================================
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CircuitBreaker = void 0;
exports.calculateDelay = calculateDelay;
exports.withRetry = withRetry;
exports.retryable = retryable;
const DEFAULT_RETRIES = 3;
const DEFAULT_BASE_DELAY_MS = 1000;
const DEFAULT_MAX_DELAY_MS = 30000;
const DEFAULT_BACKOFF = 2;
/** Calculate delay with exponential backoff */
function calculateDelay(attempt, baseDelay, maxDelay, multiplier, jitter) {
    const delay = baseDelay * Math.pow(multiplier, attempt);
    const jitted = jitter ? delay * Math.random() * 0.25 : 0;
    return Math.min(delay + jitted, maxDelay);
}
/** Check if error is retryable */
const defaultRetryable = (error) => {
    if (error instanceof Error) {
        const message = error.message.toLowerCase();
        // Network, timeout, rate limit errors
        return message.includes('network') ||
            message.includes('timeout') ||
            message.includes('429') ||
            message.includes('rate limit') ||
            message.includes('econnrefused') ||
            message.includes('enoent');
    }
    return true;
};
/** Retry an async operation */
async function withRetry(operation, options = {}) {
    const { retries = DEFAULT_RETRIES, baseDelayMs = DEFAULT_BASE_DELAY_MS, maxDelayMs = DEFAULT_MAX_DELAY_MS, backoffMultiplier = DEFAULT_BACKOFF, jitter = true, retryableErrors = defaultRetryable, } = options;
    if (!Number.isInteger(retries) || retries < 0) {
        throw new RangeError('retries must be a non-negative integer');
    }
    if (!Number.isFinite(baseDelayMs) || baseDelayMs < 0) {
        throw new RangeError('baseDelayMs must be a finite number >= 0');
    }
    if (!Number.isFinite(maxDelayMs) || maxDelayMs < 0) {
        throw new RangeError('maxDelayMs must be a finite number >= 0');
    }
    if (!Number.isFinite(backoffMultiplier) || backoffMultiplier <= 0) {
        throw new RangeError('backoffMultiplier must be a finite number > 0');
    }
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            return await operation();
        }
        catch (error) {
            lastError = error;
            // Check if should retry
            if (attempt < retries && retryableErrors(error)) {
                const delay = calculateDelay(attempt, baseDelayMs, maxDelayMs, backoffMultiplier, jitter);
                await new Promise(r => setTimeout(r, delay));
                continue;
            }
            throw error;
        }
    }
    throw lastError;
}
/** Mark function as retryable */
function retryable(fn, options) {
    return ((...args) => withRetry(() => fn(...args), options));
}
const DEFAULT_FAILURE_THRESHOLD = 5;
const DEFAULT_SUCCESS_THRESHOLD = 3;
const DEFAULT_RESET_TIMEOUT_MS = 30000;
const DEFAULT_HALF_OPEN_MAX_CALLS = 1;
/** Circuit breaker state */
class CircuitBreaker {
    constructor(options = {}) {
        this.state = 'closed';
        this.failures = 0;
        this.successes = 0;
        this.nextAttempt = 0;
        this.halfOpenCalls = 0;
        this.options = {
            failureThreshold: options.failureThreshold ?? DEFAULT_FAILURE_THRESHOLD,
            successThreshold: options.successThreshold ?? DEFAULT_SUCCESS_THRESHOLD,
            resetTimeoutMs: options.resetTimeoutMs ?? DEFAULT_RESET_TIMEOUT_MS,
            halfOpenMaxCalls: options.halfOpenMaxCalls ?? DEFAULT_HALF_OPEN_MAX_CALLS,
        };
        if (!Number.isInteger(this.options.halfOpenMaxCalls) || this.options.halfOpenMaxCalls < 1) {
            throw new RangeError('halfOpenMaxCalls must be a positive integer');
        }
    }
    /** Check if circuit allows execution */
    get canExecute() {
        if (this.state === 'closed')
            return true;
        // Half-open admits at most halfOpenMaxCalls probes at once.
        if (this.state === 'half-open')
            return this.halfOpenCalls < this.options.halfOpenMaxCalls;
        if (this.state === 'open' && Date.now() > this.nextAttempt) {
            this.state = 'half-open';
            this.successes = 0;
            return true;
        }
        return false;
    }
    /** Get current state */
    get status() {
        return this.state;
    }
    /** Get time until next attempt */
    get retryAfter() {
        return Math.max(0, this.nextAttempt - Date.now());
    }
    /** Execute operation with circuit protection */
    async execute(operation) {
        if (!this.canExecute) {
            throw new Error(`Circuit open. Retry after ${this.retryAfter}ms`);
        }
        const probe = this.state === 'half-open';
        if (probe)
            this.halfOpenCalls++;
        try {
            const result = await operation();
            this.onSuccess();
            return result;
        }
        catch (error) {
            this.onFailure();
            throw error;
        }
        finally {
            if (probe)
                this.halfOpenCalls = Math.max(0, this.halfOpenCalls - 1);
        }
    }
    onSuccess() {
        this.failures = 0;
        if (this.state === 'half-open') {
            this.successes++;
            if (this.successes >= this.options.successThreshold) {
                this.state = 'closed';
                this.halfOpenCalls = 0;
            }
        }
    }
    onFailure() {
        this.failures++;
        if (this.state === 'half-open') {
            this.state = 'open';
            this.nextAttempt = Date.now() + this.options.resetTimeoutMs;
        }
        else if (this.failures >= this.options.failureThreshold) {
            this.state = 'open';
            this.nextAttempt = Date.now() + this.options.resetTimeoutMs;
        }
    }
    /** Reset circuit */
    reset() {
        this.state = 'closed';
        this.failures = 0;
        this.successes = 0;
        this.nextAttempt = 0;
        this.halfOpenCalls = 0;
    }
}
exports.CircuitBreaker = CircuitBreaker;
