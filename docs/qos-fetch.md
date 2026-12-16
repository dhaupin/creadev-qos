# `qosFetch`

`qosFetch` combines retry, timeout, and status-aware retries for `fetch`.

```typescript
import { qosFetch } from '@creadev.org/qos';

const res = await qosFetch('https://api.example.com/data', {
  retries: 3,
  baseDelayMs: 1000,
  timeout: 15_000,
});
```

## Options

| Option | Default | Description |
|---|---|---|
| `retries` | `3` | Retry attempts after the first attempt |
| `baseDelayMs` | `1000` | Base delay |
| `maxDelayMs` | `30000` | Delay cap |
| `timeout` / `ms` | `15000` | Per-attempt timeout; `timeout` wins when both are set |
| `retryStatuses` | `[408, 429, 500, 502, 503, 504]` | Status codes that trigger a retry |
| `retryUnsafeMethods` | `false` | Also retry `POST`/`PATCH` |

The remaining `RequestInit` fields (`method`, `headers`, `body`, `signal`, and
so on) are passed to `fetchWithTimeout`.

## Retry matrix

- Idempotent methods (`GET`, `HEAD`, `OPTIONS`, `PUT`, `DELETE`) retry
  retryable statuses and network, timeout, and abort errors.
- `POST` and `PATCH` make a single attempt unless `retryUnsafeMethods: true`.
- Other methods follow the same rule as `POST`/`PATCH`; they are not in the
  idempotent set.

## Return value

A retryable status is retried. If every attempt returns a retryable status,
`qosFetch` returns the last `Response` instead of throwing. Check
`response.ok` or `response.status`; the body is still readable.

Network, timeout, and abort errors are retried for retryable methods; when the
retry budget is exhausted, the last error is thrown. Non-retryable errors are
thrown immediately.

## Notes

- Retries are only safe for idempotent operations. Set `retryUnsafeMethods`
  only when the server deduplicates the request, for example with an
  idempotency key.
- The timeout applies per attempt, not to the whole retry sequence.
- `qosFetch` does not consume the body. A caller that retries manually should
  be aware of body streams.
- Pass a caller `AbortSignal` through `signal`; `fetchWithTimeout` forwards it.
