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

import { withRetry } from './retry.js';
import { fetchWithTimeout, TimeoutOptions } from './timeout.js';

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

/** Default retryable status codes */
const DEFAULT_RETRY_STATUSES = [408, 429, 500, 502, 503, 504];
const IDEMPOTENT_METHODS = new Set(['GET', 'HEAD', 'OPTIONS', 'PUT', 'DELETE']);

class RetryableResponseError extends Error {
  constructor(readonly response: Response) {
    super(`Retryable HTTP ${response.status}`);
    this.name = 'RetryableResponseError';
  }
}

/**
 * Fetch with retry + timeout in one.
 *
 * Retryable HTTP statuses are retried for idempotent methods by default;
 * POST/PATCH are only retried with retryUnsafeMethods. If every attempt gets a
 * retryable status, the last Response is returned rather than thrown.
 */
export async function qosFetch(
  url: string | URL,
  options: RequestInit & QoSFetchOptions = {}
): Promise<Response> {
  const {
    retries = 3,
    baseDelayMs = 1000,
    maxDelayMs = 30000,
    ms,
    timeout,
    retryStatuses = DEFAULT_RETRY_STATUSES,
    retryUnsafeMethods = false,
    ...fetchInit
  } = options;

  const timeoutMs = timeout ?? ms ?? 15000;
  const method = (fetchInit.method ?? 'GET').toUpperCase();
  const canRetry = retryUnsafeMethods || IDEMPOTENT_METHODS.has(method);

  const doFetch = () => fetchWithTimeout(url as string, { ...fetchInit, timeoutMs });
  if (!canRetry) return doFetch();

  const fetchOnce = async () => {
    const response = await doFetch();
    if (retryStatuses.includes(response.status)) {
      throw new RetryableResponseError(response);
    }
    return response;
  };

  try {
    return await withRetry(fetchOnce, {
      retries,
      baseDelayMs,
      maxDelayMs,
      retryableErrors: (error: unknown) => {
        if (error instanceof RetryableResponseError) return true;
        if (error instanceof Error) {
          return /network|timeout|abort|fetch failed/i.test(error.message);
        }
        return typeof error === 'object' && error !== null &&
          (error as { name?: string }).name === 'AbortError';
      },
    });
  } catch (error) {
    if (error instanceof RetryableResponseError) return error.response;
    throw error;
  }
}
