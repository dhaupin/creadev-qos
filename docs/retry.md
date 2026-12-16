# Retry and circuit breaking

## `withRetry(operation, options?)`

Runs `operation` until it resolves or a non-retryable error is thrown. The
total number of attempts is `retries + 1` (default: 4).

| Option | Type | Default | Description |
|---|---|---|---|
| `retries` | `number` | `3` | Retry attempts after the first failure |
| `baseDelayMs` | `number` | `1000` | Delay before the first retry |
| `maxDelayMs` | `number` | `30000` | Hard cap for any delay |
| `backoffMultiplier` | `number` | `2` | Exponential multiplier |
| `jitter` | `boolean` | `true` | Adds 0-25% random jitter to each delay |
| `retryableErrors` | `(error) => boolean` | see below | Predicate deciding whether to retry |

The delay before attempt `n` is `baseDelayMs * backoffMultiplier ** n`, plus up
to 25% jitter, capped at `maxDelayMs`. `calculateDelay(attempt, base, max,
multiplier, jitter)` exposes the same calculation.

The default predicate retries `Error` messages containing `network`, `timeout`,
`429`, `rate limit`, `econnrefused`, or `enoent`. Non-`Error` values are treated
as retryable. Pass `retryableErrors` for domain-specific rules.

```typescript
const data = await withRetry(() => fetchData(), { retries: 3 });
const upload = retryable((body: string) => post(body), { retries: 2 });
```

`retryable(fn, options?)` returns a wrapped function with the same arguments.

Retries assume the operation is idempotent. Do not retry a payment or another
side effect unless the operation carries its own idempotency key.

## `CircuitBreaker`

```typescript
const breaker = new CircuitBreaker({
  failureThreshold: 5,
  successThreshold: 3,
  resetTimeoutMs: 30_000,
});
await breaker.execute(() => apiCall());
```

| Option | Default | Description |
|---|---|---|
| `failureThreshold` | `5` | Consecutive failures that open the circuit |
| `successThreshold` | `3` | Half-open successes that close it again |
| `resetTimeoutMs` | `30000` | Time the circuit stays open |

States are `closed` (calls pass), `open` (calls fail fast), and `half-open`
(probes pass). Once `resetTimeoutMs` elapses, the next call moves the circuit to
`half-open`; every probe is admitted until `successThreshold` successes close
it. A single failure in `half-open` reopens the circuit and restarts the timer.

`execute` throws `Circuit open. Retry after <n>ms` while the circuit is open.
`status`, `retryAfter`, `canExecute`, and `reset()` are available for
observability and tests.

The breaker is per-instance and in-memory. It does not coordinate across
processes or edge isolates.

## Input validation

`withRetry` throws `RangeError` when `retries` is negative or fractional, or
when `baseDelayMs`, `maxDelayMs`, or `backoffMultiplier` is non-finite or out
of range. `CircuitBreaker` accepts `halfOpenMaxCalls` (default 1) to cap
concurrent probes while the circuit is half-open.
