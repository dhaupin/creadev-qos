# @creadev.org/qos docs

Part of [Creadev](https://creadev.org).

Shared quality-of-service primitives for weisync, Threadforge, migrare, and the
rest of the struct family. The root [README](../README.md) has install and quick
start; these pages cover the contracts and failure semantics.

| Page | Covers |
|---|---|
| [retry](./retry.md) | `withRetry`, `calculateDelay`, `retryable`, `CircuitBreaker` |
| [timeout](./timeout.md) | `withTimeout`, `timeoutSignal`, `fetchWithTimeout` |
| [qos-fetch](./qos-fetch.md) | `qosFetch`: retries and timeout for `fetch` |
| [bulkhead](./bulkhead.md) | Concurrency isolation and queue draining |
| [throttler](./throttler.md) | Per-wrapper call-rate limiting |
| [http](./http.md) | `isSecureRequest` and proxy-header trust |

## Defaults

| Primitive | Default |
|---|---|
| `withRetry` | 3 retries, 1 s base delay, 2x backoff, 0-25% jitter, 30 s cap |
| `CircuitBreaker` | 5 failures to open, 3 successes to close, 30 s open |
| `withTimeout` | 30 s |
| `fetchWithTimeout` | 30 s |
| `qosFetch` | 3 retries, 15 s per-attempt timeout, retries 408/429/5xx for idempotent methods |
| `Bulkhead` | 10 concurrent |
| `Throttler` | 10 calls per 1 s window |

## Failure semantics

- **Retries are bounded.** `withRetry` makes at most `retries + 1` attempts.
  Non-retryable errors are thrown immediately.
- **Timeouts reject, they do not cancel.** `withTimeout` rejects the returned
  promise; the underlying operation keeps running unless it uses an
  `AbortSignal`. Use `fetchWithTimeout` or `qosFetch` for cancellable work.
- **`qosFetch` returns the last retryable response.** When status retries are
  exhausted it resolves with the last `Response` instead of throwing; check
  `response.ok` or `response.status`.
- **The circuit breaker admits probes in half-open.** It needs
  `successThreshold` successes to close, and a single failure reopens it.
- **Bulkhead queues are unbounded.** Bound the work at the caller or pair it
  with a timeout.
- **The throttler drops excess calls.** A throttled wrapper returns `undefined`
  when the window is full; it does not queue.
- **`isSecureRequest` is not an authorization check.** Proxy headers are
  client-controlled unless a trusted proxy overwrites them.
