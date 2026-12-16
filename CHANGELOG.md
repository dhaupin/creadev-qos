# Changelog

## 0.3.3

### Fixed

- `qosFetch` retries retryable HTTP statuses for idempotent methods, requires
  `retryUnsafeMethods` for POST/PATCH, returns the last response when the retry
  budget is exhausted, and accepts the `timeout` alias.
- `fetchWithTimeout` preserves a caller-supplied `AbortSignal`; `timeoutSignal`
  unrefs its fallback timer.
- `CircuitBreaker` admits probes in half-open until `successThreshold`
  successes close it.
- `Bulkhead` drains its queue (fixing a queue deadlock) and validates
  `concurrency`.
- `Throttler` uses a unique key per wrapper and prunes expired keys.
- `isSecureRequest` matches proxy headers case-insensitively and documents the
  trust boundary.
- Added the docs lane under `docs/`.
