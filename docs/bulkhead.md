# Bulkhead

Limits how many operations run at once and queues the rest.

```typescript
const bulkhead = new Bulkhead({ concurrency: 5 });
const result = await bulkhead.run(() => apiCall());
```

| Option | Default | Description |
|---|---|---|
| `concurrency` | `10` | Maximum simultaneous executions; must be a positive integer |

`run(fn)` returns a promise. If a slot is free, `fn` starts immediately;
otherwise the call waits in a FIFO queue. When a running call settles (resolve
or reject), the next queued call starts. Each call settles independently; one
failure does not reject the queue.

`isFull()` reports whether every slot is busy. `getStatus()` returns
`{ running, queued, uptime }`. `createBulkhead(options)` is a factory
equivalent.

```typescript
if (bulkhead.isFull()) {
  // shed load or wait
}
await bulkhead.run(() => apiCall());
```

## Caveats

- The queue is unbounded. Bound the number of callers or pair the bulkhead with
  a timeout; otherwise a slow dependency can grow the queue without limit.
- Queued calls are not cancellable through the bulkhead. Use an `AbortSignal`
  inside `fn` if the work supports it.
- The limit is per instance and in-memory; it does not coordinate across
  processes.
- `concurrency` must be a positive integer; the constructor throws `RangeError`
  otherwise.

## Queue bound

`new Bulkhead({ concurrency, maxQueue })` caps how many calls may wait.
`maxQueue` defaults to 1000; `0` disables queueing so a call rejects as soon
as all slots are busy. Excess calls reject with `BulkheadFullError` (exported
from the package root) whose `queued` field reports the current depth.
