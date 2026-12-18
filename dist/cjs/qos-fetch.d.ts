/**
 * ============================================================================
 * qosFetch - Combined retry + timeout in one
 * ============================================================================
 *
 * PURPOSE:
 * Convenience wrapper combining withRetry + fetchWithTimeout for common
 * fetch use cases.
 *
 * USAGE:
 * ```typescript
 * import { qosFetch } from '@creadev.org/qos';
 *
 * const res = await qosFetch('https://api.example.com/data', {
 *   retries: 3,
 *   baseDelayMs: 1000,
 *   timeout: 15000,
 * });
 * ```
 * ============================================================================
 */
import { TimeoutOptions } from './timeout.js';
export interface QoSFetchOptions extends TimeoutOptions {
    /** Max retry attempts (default: 3) */
    retries?: number;
    /** Base delay in ms (default: 1000) */
    baseDelayMs?: number;
    /** Max delay cap in ms (default: 30000) */
    maxDelayMs?: number;
    /** Retryable HTTP status codes */
    retryStatuses?: number[];
    /** Alias for TimeoutOptions.ms */
    timeout?: number;
    /** Retry POST/PATCH too (default: false; they may not be idempotent) */
    retryUnsafeMethods?: boolean;
}
/**
 * Fetch with retry + timeout in one.
 *
 * Retryable HTTP statuses are retried for idempotent methods by default;
 * POST/PATCH are only retried with retryUnsafeMethods. If every attempt gets a
 * retryable status, the last Response is returned rather than thrown.
 */
export declare function qosFetch(url: string | URL, options?: RequestInit & QoSFetchOptions): Promise<Response>;
