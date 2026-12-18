/**
 * @creadev.org/qos
 * 
 * Quality of Service utilities - retry, timeout, circuit breaker.
 * 
 * EXAMPLES:
 * ```typescript
 * import { withRetry, CircuitBreaker, withTimeout } from '@creadev.org/qos';
 * 
 * // Retry with backoff
 * const result = await withRetry(fetchData(), { retries: 3 });
 * 
 * // Circuit breaker
 * const breaker = new CircuitBreaker({ failureThreshold: 5 });
 * await breaker.execute(() => apiCall());
 * 
 * // Timeout
 * const result = await withTimeout(fetchData(), { ms: 5000 });
 * ```
 * 
 * ============================================================================
 */

export {
  withRetry,
  retryable,
  CircuitBreaker,
  calculateDelay,
} from './retry.js';
export type { RetryOptions, CircuitBreakerOptions } from './retry.js';

export {
  withTimeout,
  timeoutSignal,
  fetchWithTimeout,
} from './timeout.js';
export type { TimeoutOptions } from './timeout.js';

export { isSecureRequest } from './http.js';

// NEW from vant: Throttler
export { Throttler, createThrottler } from './throttler.js';
export type { ThrottlerOptions, ThrottlerStats } from './throttler.js';

// NEW from vant: Bulkhead
export { Bulkhead, BulkheadFullError, createBulkhead } from './bulkhead.js';
export type { BulkheadOptions, BulkheadStats } from './bulkhead.js';

// NEW: qosFetch - combined retry + timeout for fetch
export { qosFetch } from './qos-fetch.js';
export type { QoSFetchOptions } from './qos-fetch.js';
