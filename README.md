# @creadev.org/qos

> Quality of Service utilities - retry, timeout, circuit breaker, throttler, bulkhead, and fetch helpers.

[![npm](https://img.shields.io/npm/v/@creadev.org/qos)](https://www.npmjs.com/package/@creadev.org/qos)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Creadev](https://img.shields.io/badge/Creadev-creadev.org-6f42c1)](https://creadev.org)

## Install

```bash
npm install @creadev.org/qos
```

## Docs

Full contracts and failure semantics live in [docs/](./docs/README.md):

- [retry](./docs/retry.md) - `withRetry`, `retryable`, `CircuitBreaker`
- [timeout](./docs/timeout.md) - `withTimeout`, `timeoutSignal`, `fetchWithTimeout`
- [qosFetch](./docs/qos-fetch.md) - retries and timeout for `fetch`
- [bulkhead](./docs/bulkhead.md) - concurrency isolation
- [throttler](./docs/throttler.md) - per-wrapper call-rate limiting
- [http](./docs/http.md) - `isSecureRequest`

## Usage

### Retry with backoff

```typescript
import { withRetry } from '@creadev.org/qos';

const data = await withRetry(() => fetchData(), {
  retries: 3,
  baseDelayMs: 1000,
});
```

### Circuit breaker

```typescript
import { CircuitBreaker } from '@creadev.org/qos';

const breaker = new CircuitBreaker({
  failureThreshold: 5,
  successThreshold: 3,
  resetTimeoutMs: 30_000,
});

try {
  const result = await breaker.execute(() => apiCall());
} catch (err) {
  // Circuit open - failure threshold reached
}
```

### Timeout

```typescript
import { withTimeout } from '@creadev.org/qos';

const result = await withTimeout(() => fetchData(), { ms: 5000 });
```

### qosFetch

```typescript
import { qosFetch } from '@creadev.org/qos';

const res = await qosFetch('https://api.example.com/data', {
  retries: 3,
  timeout: 15_000,
});
if (!res.ok) {
  // Retryable statuses return the last response after the retry budget.
}
```

### Throttler

```typescript
import { Throttler } from '@creadev.org/qos';

const t = new Throttler({ limit: 10, window: 1000 });
const throttled = t.throttle(() => doWork());
throttled(); // Dropped calls return undefined.
```

### Bulkhead

```typescript
import { Bulkhead } from '@creadev.org/qos';

const b = new Bulkhead({ concurrency: 5 });
await b.run(() => apiCall()); // Queued if all slots are busy.
```

### Secure request detection

```typescript
import { isSecureRequest } from '@creadev.org/qos';

const secure = isSecureRequest(request.headers);
```

## API

### withRetry

| Option | Type | Default | Description |
|---|---|---|---|
| `retries` | `number` | `3` | Retry attempts after the first failure |
| `baseDelayMs` | `number` | `1000` | Base delay |
| `maxDelayMs` | `number` | `30000` | Delay cap |
| `backoffMultiplier` | `number` | `2` | Exponential multiplier |
| `jitter` | `boolean` | `true` | Add 0-25% jitter |
| `retryableErrors` | `(error) => boolean` | built-in | Retry predicate |

### CircuitBreaker

| Member | Description |
|---|---|
| `execute(fn)` | Run `fn` under the breaker |
| `status` | `'closed' \| 'open' \| 'half-open'` |
| `retryAfter` | Milliseconds until the next probe |
| `canExecute` | Whether a call is currently admitted |
| `reset()` | Return to `closed` |

### Timeout

| Member | Description |
|---|---|
| `withTimeout(fn, { ms, message })` | Reject if `fn` does not settle in time |
| `timeoutSignal(ms)` | `AbortSignal` that aborts after `ms` |
| `fetchWithTimeout(url, { timeoutMs, signal })` | `fetch` with timeout and caller signal forwarding |

### qosFetch

| Option | Default | Description |
|---|---|---|
| `retries` | `3` | Retry attempts |
| `baseDelayMs` | `1000` | Base delay |
| `maxDelayMs` | `30000` | Delay cap |
| `timeout` / `ms` | `15000` | Per-attempt timeout |
| `retryStatuses` | `[408, 429, 500, 502, 503, 504]` | Statuses to retry |
| `retryUnsafeMethods` | `false` | Retry `POST`/`PATCH` |

### Throttler

| Member | Description |
|---|---|
| `new Throttler({ limit, window })` | Max calls per window |
| `throttle(fn)` | Wrap; returns `undefined` when dropped |
| `clear()` | Clear all buckets |
| `stats()` | `{ tracked, uptime }` |

### Bulkhead

| Member | Description |
|---|---|
| `new Bulkhead({ concurrency })` | Maximum concurrent calls |
| `run(fn)` | Execute, queue if at capacity |
| `isFull()` | Whether all slots are busy |
| `getStatus()` | `{ running, queued, uptime }` |

### isSecureRequest

Accepts `Headers` or a header record and reports whether the request arrived
over HTTPS according to proxy headers. See the [http docs](./docs/http.md) for
the trust boundary.

## License

MIT
