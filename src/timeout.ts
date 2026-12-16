/**
 * ============================================================================
 * Timeout Utilities
 * ============================================================================
 * 
 * PURPOSE:
 * Timeout wrapper for async operations.
 * 
 * USAGE:
 * ```typescript
 * import { withTimeout, timeoutSignal } from '@creadev.org/qos/timeout';
 * 
 * // With timeout
 * const result = await withTimeout(fetchData(), { ms: 5000 });
 * 
 * // AbortController for fetch
 * const signal = timeoutSignal(5000);
 * fetch(url, { signal });
 * ```
 * 
 * ============================================================================
 */

export interface TimeoutOptions {
  /** Timeout in ms (default: 30000) */
  ms?: number;
  /** Custom error message */
  message?: string;
}

/** Create AbortSignal with timeout */
export function timeoutSignal(ms: number): AbortSignal {
  if (!Number.isFinite(ms) || ms < 0) {
    throw new RangeError('ms must be a finite number >= 0');
  }
  const timeoutFn = (AbortSignal as unknown as { timeout?: (ms: number) => AbortSignal }).timeout;
  if (typeof timeoutFn === 'function') return timeoutFn(ms);
  const controller = new AbortController();
  const handle = setTimeout(() => controller.abort(), ms);
  // Do not pin a CLI/server process with the fallback timer.
  (handle as unknown as { unref?: () => void }).unref?.();
  return controller.signal;
}

/** Execute function with timeout */
export async function withTimeout<T>(
  operation: () => Promise<T>,
  options: TimeoutOptions = {}
): Promise<T> {
  const ms = options.ms ?? 30000;
  if (!Number.isFinite(ms) || ms < 0) {
    throw new RangeError('ms must be a finite number >= 0');
  }
  const message = options.message ?? `Operation timed out after ${ms}ms`;
  
  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
  let settled = false;
  
  const racePromise = Promise.race([
    operation(),
    new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => {
        settled = true;
        reject(new Error(message));
      }, ms);
    }),
  ]);

  try {
    return await racePromise;
  } finally {
    if (!settled && timeoutHandle) {
      clearTimeout(timeoutHandle);
    }
  }
}

/** Wrapper for fetch with timeout; preserves a caller-supplied signal */
export async function fetchWithTimeout(
  url: string,
  options: RequestInit & { timeoutMs?: number } = {}
): Promise<Response> {
  const { timeoutMs = 30000, signal: callerSignal, ...fetchOptions } = options;
  if (!Number.isFinite(timeoutMs) || timeoutMs < 0) {
    throw new RangeError('timeoutMs must be a finite number >= 0');
  }
  const controller = new AbortController();
  const onAbort = () => controller.abort();

  if (callerSignal) {
    if (callerSignal.aborted) controller.abort();
    else callerSignal.addEventListener('abort', onAbort, { once: true });
  }

  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutHandle);
    callerSignal?.removeEventListener('abort', onAbort);
  }
}
