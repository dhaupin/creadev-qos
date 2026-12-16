# AGENTS.md — @creadev.org/qos

> Canonical guide for AI coding agents working in this repo.
> Part of [Creadev](https://creadev.org).

## TL;DR

1. TypeScript library. `npm run build` runs `tsc`; `npx vitest run` is the gate
   (23 tests).
2. Public API lives in `src/index.ts`. Docs live in `docs/` and are linked from
   the root README; keep `docs/README.md` in sync when adding an export.
3. Release is npm trusted publishing (OIDC) from the `publish.yml` tag workflow.
   OIDC publishing is landing in `dhaupin/coreforge`; until it is available,
   0.x is the manual ship lane. The legacy `NPM_TOKEN` is invalid and must not
   be reintroduced.
4. Defaults are contracts. Changing a default or a failure mode is a release
   note item.
5. Part of Creadev: https://creadev.org.

## Layout

```
src/
  retry.ts       withRetry, calculateDelay, retryable, CircuitBreaker
  timeout.ts     withTimeout, timeoutSignal, fetchWithTimeout
  qos-fetch.ts   qosFetch
  bulkhead.ts    Bulkhead
  throttler.ts   Throttler
  http.ts        isSecureRequest
  index.ts       public exports
docs/            contracts and failure semantics
```

## Conventions

- Every primitive needs a test for the failure path, not only the happy path.
- Do not swallow an error to make a retry loop green; surface the last error.
- Timers created in a library must be cleared or unref'd.
- Queueing without a bound is a DoS vector; document or bound it.
- Keep `encode`/`timeout`/`retry` semantics consistent across `qosFetch` and the
  primitives.

## Audit notes (resolved in 0.3.4)

- `withRetry` throws `RangeError` for a negative/fractional `retries` or a
  non-finite/negative delay or multiplier instead of throwing `undefined`.
- `timeoutSignal`, `withTimeout`, and `fetchWithTimeout` reject non-finite or
  negative timeouts with `RangeError`.
- `Bulkhead` takes a `maxQueue` bound (default 1000, `0` disables queueing) and
  rejects excess calls with `BulkheadFullError` instead of growing forever.
- `CircuitBreaker` takes `halfOpenMaxCalls` (default 1) so a recovering
  dependency does not get a probe stampede.
- `isSecureRequest` also reads `Forwarded`, `X-Forwarded-Ssl`, and
  `Front-End-Https`.
