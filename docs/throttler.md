# Throttler

Enforces a maximum number of calls per time window. Unlike a debounce, it does
not wait for silence; it drops excess calls.

```typescript
const throttler = new Throttler({ limit: 10, window: 1000 });
const throttled = throttler.throttle(() => doWork());

throttled(); // runs
throttled(); // runs while under the limit
// once 10 calls are in the window, later calls return undefined
```

| Option | Default | Description |
|---|---|---|
| `limit` | `10` | Max calls per window; non-negative integer |
| `window` | `1000` | Window size in ms; must be greater than 0 |

`throttle(fn)` returns a wrapper with the same parameters. The wrapper returns
`fn(...args)` when the call is allowed and `undefined` when it is dropped. It
does not queue or delay calls.

Each call to `throttle` gets a unique bucket (`throttle:<n>`), so wrapping the
same function twice does not share a counter. Expired timestamps are pruned on
each call and empty buckets are removed.

`limit: 0` drops every call. `clear()` resets all buckets. `stats()` returns
`{ tracked, uptime }`. `createThrottler(options)` is a factory equivalent.

## Caveats

- The limiter is synchronous and per-instance. It is not a distributed rate
  limiter; use a shared store for multi-process limits.
- It uses `Date.now()`; clock jumps can extend or shorten a window.
- The wrapper is a drop policy, not a queue. If the caller needs every call,
  use a queue or backpressure mechanism instead.
